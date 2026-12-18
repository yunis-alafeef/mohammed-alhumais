import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { attachErrorHandler, createApp, injectSeoMeta } from './app.ts';

/**
 * Vercel serverless entry. Static files (JS/CSS/images) are served by Vercel's CDN;
 * everything else (API, robots, sitemap and SPA pages) is routed here.
 */
const here = path.dirname(fileURLToPath(import.meta.url));
let indexHtmlCache: string | null = null;
function readIndexHtml(): string {
  if (!indexHtmlCache) {
    const candidates = [path.join(here, 'index.html'), path.resolve(process.cwd(), 'dist/index.html')];
    const found = candidates.find((p) => fs.existsSync(p));
    indexHtmlCache = found ? fs.readFileSync(found, 'utf-8') : '<!doctype html><title>Site</title>';
  }
  return indexHtmlCache;
}

const app = createApp();

app.get('*', async (_req, res) => {
  res
    .status(200)
    .set({
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=600',
    })
    .end(await injectSeoMeta(readIndexHtml()));
});

attachErrorHandler(app);

export default app;
