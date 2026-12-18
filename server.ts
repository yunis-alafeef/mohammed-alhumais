import fs from 'fs';
import path from 'path';
import express from 'express';
import dotenv from 'dotenv';
import helmet from 'helmet';
import { runMigrations } from './server/migrations.ts';
import { db } from './server/db.ts';
import { getSeoSettings } from './server/serializers.ts';
import { UPLOADS_DIR } from './server/uploads.ts';
import authRoutes from './server/routes/auth.ts';
import publicRoutes from './server/routes/public.ts';
import adminRoutes from './server/routes/admin.ts';

dotenv.config();
runMigrations();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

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

// Static safe serving of uploaded media files with nosniff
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

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// Dynamic robots.txt from SEO settings
app.get('/robots.txt', (req, res) => {
  const seo = getSeoSettings();
  const baseUrl = seo.canonical_url || `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
    seo.robots_allow
      ? `User-agent: *\nAllow: /\nDisallow: /admin\nSitemap: ${baseUrl.replace(/\/$/, '')}/sitemap.xml\n`
      : `User-agent: *\nDisallow: /\n`
  );
});

// Dynamic sitemap.xml including published blog posts
app.get('/sitemap.xml', (req, res) => {
  const seo = getSeoSettings();
  const baseUrl = (seo.canonical_url || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  const staticPaths = ['/', '/about', '/social', '/videos', '/gallery', '/blog', '/journey', '/interests', '/guestbook', '/card', '/contact'];
  const posts = db.prepare("SELECT slug, updated_at FROM blog_posts WHERE status = 'published' ORDER BY updated_at DESC").all() as Array<{ slug: string; updated_at: string }>;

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

function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function injectSeoMeta(html: string): string {
  try {
    const seo = getSeoSettings();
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

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      if (req.originalUrl.startsWith('/api') || req.originalUrl.startsWith('/uploads')) {
        next();
        return;
      }
      try {
        const templatePath = path.resolve(process.cwd(), 'index.html');
        let template = fs.readFileSync(templatePath, 'utf-8');
        template = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(injectSeoMeta(template));
      } catch (e) {
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir, { maxAge: '7d' }));
    app.get('*', (_req, res) => {
      const indexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
      res.status(200).set({ 'Content-Type': 'text/html' }).end(injectSeoMeta(indexHtml));
    });
  }

  // Global error handler
  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('Server error:', err.message);
    res.status(400).json({ error: err.message || 'حدث خطأ غير متوقع.' });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
