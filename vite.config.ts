import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const STANDALONE = 'teamquiz-offline.html';

/**
 * Two ways to play without a network (Architecture.md, A10 and A11):
 * `sw.js` for the installed web app, and one single HTML file that a
 * double-click opens — no server, no installation.
 */
function offline(): Plugin {
  return {
    name: 'offline',
    apply: 'build',
    writeBundle({ dir }) {
      if (!dir) throw new Error('No output directory for the offline files');
      writeServiceWorker(dir);
      writeStandalone(dir);
    },
  };
}

/** The version is a checksum of all files: one changed byte triggers an update. */
function writeServiceWorker(dir: string) {
  const files = readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((d) => d.isFile() && d.name !== 'sw.js' && d.name !== STANDALONE)
    .map((d) => join(d.parentPath, d.name).slice(join(dir, '/').length).replaceAll('\\', '/'))
    .sort();
  const template = readFileSync(new URL('./src/sw/sw-template.js', import.meta.url), 'utf8');
  const checksum = createHash('sha256').update(template);
  for (const file of files) checksum.update(file).update(readFileSync(join(dir, file)));
  // The start page is stored as "./", not additionally as index.html.
  const list = ['./', ...files.filter((f) => f !== 'index.html')];
  writeFileSync(join(dir, 'sw.js'), template
    .replace('__VERSION__', checksum.digest('hex').slice(0, 12))
    .replace('__FILES__', JSON.stringify(list, null, 2)));
}

/** Scripts, styles, font and icon move into the page: file:// cannot load modules. */
function writeStandalone(dir: string) {
  const read = (path: string) => readFileSync(join(dir, path));
  const html = readFileSync(join(dir, 'index.html'), 'utf8')
    .replace(/\s*<link rel="(manifest|apple-touch-icon|modulepreload)"[^>]*>/g, '')
    .replace(/href="\.\/(icons\/icon\.svg)"/, (_, path: string) => `href="data:image/svg+xml;base64,${read(path).toString('base64')}"`)
    .replace(/<link rel="stylesheet"[^>]*href="\.\/([^"]+)"[^>]*>/g, (_, path: string) => {
      const css = read(path).toString().replace(/url\(["']?(?:\.\/)?([^"')]+\.woff2)["']?\)/g,
        (__, font: string) => `url(data:font/woff2;base64,${read(join('assets', font)).toString('base64')})`);
      return `<style>${css}</style>`;
    })
    .replace(/<script type="module"[^>]*src="\.\/([^"]+)"[^>]*><\/script>/g, (_, path: string) => {
      const js = read(path).toString().replaceAll('</script', '<\\/script').replaceAll('<!--', '\\x3C!--');
      return `<script type="module">${js}</script>`;
    });
  const left = /(?:src|href)="\.\/[^"]*"/.exec(html.replace(/<(script|style)[\s\S]*?<\/\1>/g, ''));
  if (left) throw new Error(`Standalone file still refers to ${left[0]}`);
  writeFileSync(join(dir, STANDALONE), html);
}

// Relative base, so the build also runs from a subdirectory; navigation uses
// hash routes anyway.
export default defineConfig({
  base: './',
  plugins: [react(), offline()],
  server: { port: 3000 },
  preview: { port: 3000 },
});
