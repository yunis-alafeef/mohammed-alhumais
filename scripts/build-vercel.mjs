// Builds the site for Vercel using the Build Output API (https://vercel.com/docs/build-output-api):
//   .vercel/output/static         → Vite frontend served from Vercel's CDN
//   .vercel/output/functions/api  → Express server (API + SEO-aware HTML) as one Node function
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { build } from 'esbuild';

const root = process.cwd();
const out = path.join(root, '.vercel/output');
const staticDir = path.join(out, 'static');
const funcDir = path.join(out, 'functions/api.func');

fs.rmSync(out, { recursive: true, force: true });

console.log('› Building frontend (vite)…');
execSync('npx vite build', { stdio: 'inherit' });

fs.mkdirSync(staticDir, { recursive: true });
fs.cpSync(path.join(root, 'dist'), staticDir, { recursive: true });
fs.mkdirSync(funcDir, { recursive: true });
// index.html is served by the function so SEO tags from the dashboard are injected.
fs.renameSync(path.join(staticDir, 'index.html'), path.join(funcDir, 'index.html'));

console.log('› Bundling server function (esbuild)…');
await build({
  entryPoints: [path.join(root, 'server/vercel.ts')],
  outfile: path.join(funcDir, 'index.mjs'),
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  sourcemap: false,
  logLevel: 'warning',
  banner: {
    js: "import { createRequire as __createRequire } from 'module'; const require = __createRequire(import.meta.url);",
  },
  plugins: [
    {
      // The native libSQL client is only used for local SQLite files; on Vercel the
      // pure-fetch client (@libsql/client/web) talks to Turso over HTTPS.
      name: 'externalize-native-libsql',
      setup(b) {
        b.onResolve({ filter: /^@libsql\/client$/ }, () => ({ path: '@libsql/client', external: true }));
        b.onResolve({ filter: /^vite$/ }, () => ({ path: 'vite', external: true }));
      },
    },
  ],
});

fs.writeFileSync(
  path.join(funcDir, '.vc-config.json'),
  JSON.stringify(
    {
      runtime: 'nodejs22.x',
      handler: 'index.mjs',
      launcherType: 'Nodejs',
      shouldAddHelpers: false,
      maxDuration: 30,
    },
    null,
    2
  )
);

fs.writeFileSync(
  path.join(out, 'config.json'),
  JSON.stringify(
    {
      version: 3,
      routes: [
        { src: '^/assets/(.*)$', headers: { 'cache-control': 'public, max-age=31536000, immutable' }, continue: true },
        { handle: 'filesystem' },
        { src: '^/(.*)$', dest: '/api' },
      ],
    },
    null,
    2
  )
);

console.log('✓ Vercel build output ready in .vercel/output');
