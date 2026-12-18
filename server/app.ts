import 'express-async-errors';
import express from 'express';
import helmet from 'helmet';
import { ensureMigrations } from './migrations.ts';
import { db } from './db.ts';
import { getSeoSettings } from './serializers.ts';
import { UPLOADS_DIR, isBlobStorage } from './uploads.ts';
import authRoutes from './routes/auth.ts';
import publicRoutes from './routes/public.ts';
import adminRoutes from './routes/admin.ts';

/** Shared Express app used by the Node server (server.ts) and the Vercel function (server/vercel.ts). */
export function createApp(): express.Express {
  const app = express();

  // Trust reverse proxy headers for accurate client IP rate limiting
  app.set('trust proxy', 1);

  // Security headers (keep frameguard off for preview iframe compatibility)
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginEmbedderPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      frameguard: false,
    })
  );

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: false, limit: '2mb' }));

  // Make sure the schema exists before any request touches the database.
  app.use(async (req, _res, next) => {
    try {
      await ensureMigrations();
      next();
    } catch (error) {
      // Let the SPA shell load; API calls report the configuration problem.
      if (req.path.startsWith('/api') || req.path === '/sitemap.xml') next(error);
      else next();
    }
  });

  // Static safe serving of locally uploaded media files with nosniff
  if (!isBlobStorage()) {
    app.use(
      '/uploads',
      express.static(UPLOADS_DIR, {
        maxAge: '30d',
        immutable: true,
        setHeaders: (res) => {
          res.setHeader('X-Content-Type-Options', 'nosniff');
        },
      })
    );
  }

  // API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/public', publicRoutes);
  app.use('/api/admin', adminRoutes);

  // Health check
  app.get('/api/health', async (_req, res) => {
    await db.prepare('SELECT 1 AS ok').get();
    res.json({ ok: true, storage: isBlobStorage() ? 'vercel-blob' : 'local' });
  });

  // Dynamic robots.txt from SEO settings
  app.get('/robots.txt', async (req, res) => {
    const seo = await getSeoSettings().catch(() => null);
    const baseUrl = seo?.canonical_url || `${req.protocol}://${req.get('host')}`;
    res.type('text/plain').send(
      !seo || seo.robots_allow
        ? `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${baseUrl.replace(/\/$/, '')}/sitemap.xml\n`
        : `User-agent: *\nDisallow: /\n`
    );
  });

  // Dynamic sitemap.xml including published blog posts
  app.get('/sitemap.xml', async (req, res) => {
    const seo = await getSeoSettings();
    const baseUrl = (seo.canonical_url || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const staticPaths = ['/', '/about', '/social', '/videos', '/gallery', '/blog', '/journey', '/interests', '/guestbook', '/card', '/contact'];
    const posts = (await db
      .prepare("SELECT slug, updated_at FROM blog_posts WHERE status = 'published' ORDER BY updated_at DESC")
      .all()) as Array<{ slug: string; updated_at: string }>;

    const xmlEscape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    const urls = [
      ...staticPaths.map((p) => `<url><loc>${xmlEscape(baseUrl + p)}</loc><changefreq>weekly</changefreq><priority>${p === '/' ? '1.0' : '0.8'}</priority></url>`),
      ...posts.map((p) => `<url><loc>${xmlEscape(`${baseUrl}/blog/${encodeURIComponent(p.slug)}`)}</loc><lastmod>${xmlEscape((p.updated_at || '').slice(0, 10))}</lastmod><changefreq>monthly</changefreq><priority>0.7</priority></url>`),
    ];

    res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`);
  });

  // Unknown API routes return clean JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'المسار غير موجود.' });
  });

  return app;
}

function escapeHtmlAttr(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export async function injectSeoMeta(html: string): Promise<string> {
  try {
    const seo = await getSeoSettings();
    let out = html;
    if (seo.site_title) {
      const safeTitle = escapeHtmlAttr(seo.site_title);
      out = out.replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`);
      out = out.replace(/property="og:title" content="[^"]*"/, `property="og:title" content="${safeTitle}"`);
    }
    if (seo.site_description) {
      const safeDesc = escapeHtmlAttr(seo.site_description);
      out = out.replace(/name="description" content="[^"]*"/, `name="description" content="${safeDesc}"`);
      out = out.replace(/property="og:description" content="[^"]*"/, `property="og:description" content="${safeDesc}"`);
    }
    return out;
  } catch {
    return html;
  }
}

export function attachErrorHandler(app: express.Express): void {
  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('Server error:', err.message);
    const isConfig = err.message?.includes('قاعدة البيانات غير مهيأة');
    res.status(isConfig ? 500 : 400).json({ error: err.message || 'حدث خطأ غير متوقع.' });
  });
}
