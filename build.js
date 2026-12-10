import * as esbuild from 'esbuild';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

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
    'process.env.NODE_ENV': '"production"'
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
  execSync('vre run index.html', { stdio: 'inherit' });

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