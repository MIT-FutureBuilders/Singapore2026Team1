import * as esbuild from 'esbuild';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

// Load .env / .env.local (shell/Netlify env vars take priority)
for (const f of ['.env', '.env.local']) {
  if (!fs.existsSync(f)) continue;
  for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!m || line.trim().startsWith('#')) continue;
    const v = m[2].replace(/^(['"])(.*)\1$/, '$2');
    if (!process.env[m[1]] && v) process.env[m[1]] = v;
  }
}
const env = process.env;
const SB_URL = env.VITE_SUPABASE_URL || env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || '';
const SB_KEY = env.VITE_SUPABASE_PUBLISHABLE_KEY || env.VITE_SUPABASE_ANON_KEY || env.SUPABASE_ANON_KEY || env.SUPABASE_PUBLISHABLE_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
if (!SB_URL || !SB_KEY) console.warn('WARNING: Supabase URL/key not found. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local or Netlify env vars.');

const watch = process.argv.includes('--watch');
const SRC_DIR = './src';
const WATCHED = /\.(jsx?|css)$/;

const options = {
  entryPoints: ['./src/main.jsx'],
  bundle: true,
  format: 'esm',
  outdir: './dist',
  jsx: 'automatic',
  jsxImportSource: 'https://esm.sh/react@18.3.1',
  external: ['https://esm.sh/*'],
  define: {
    'process.env.NODE_ENV': '"production"',
    'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(SB_URL),
    'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY': JSON.stringify(SB_KEY)
  },
  sourcemap: true,
  plugins: watch
    ? [
        {
          name: 'rebuild-log',
          setup(build) {
            build.onEnd((result) => {
              if (result.errors.length) {
                console.error(
                  `✗ Build failed (${result.errors.length} error${result.errors.length > 1 ? 's' : ''})`,
                );
              } else {
                console.log(
                  `✓ Rebuilt → dist/main.js [${new Date().toLocaleTimeString()}]`,
                );
              }
            });
          },
        },
      ]
    : [],
};

if (!watch) {
  await esbuild.build(options);
  console.log('Build complete → dist/main.js');
} else {
  const ctx = await esbuild.context(options);
  await ctx.rebuild();

  console.log('Initial build complete → dist/main.js');
  try {
    execSync('vre run index.html', { stdio: 'inherit' });
  } catch {
    console.log('Skipping auto-open: "vre" command not found. Open index.html manually or keep watching.');
  }

  console.log('Watching src/ for changes → dist/main.js (Ctrl+C to stop)');

  let pending = null;
  let timer = null;

  const rebuild = async () => {
    if (pending) await pending;

    pending = ctx.rebuild()
      .then(() => {
        execSync('vre refresh index.html', { stdio: 'inherit' });
      })
      .catch((err) => {
        console.error('✗ Rebuild error:', err.message);
      });

    return pending;
  };

  fs.watch(SRC_DIR, (_event, filename) => {
    if (filename && !WATCHED.test(String(filename))) return;

    clearTimeout(timer);
    timer = setTimeout(rebuild, 60);
  });

  process.on('SIGINT', async () => {
    await ctx.dispose();
    process.exit(0);
  });

  await new Promise(() => {});
}