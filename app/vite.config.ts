import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const COURSES_DIR = fileURLToPath(new URL('../courses', import.meta.url));

/**
 * Course data files the app needs (JSON). Course materials (PDF, Word, PowerPoint…)
 * stay on this PC and are never published: anything inside a materials/ folder,
 * and any file that is not JSON, is skipped.
 */
const isCourseDataFile = (file: string) =>
  file.toLowerCase().endsWith('.json') && !file.split(/[\\/]/).includes('materials');

/**
 * Makes ../courses available to the app at the URL ./courses/...
 *  - dev:   serves the files directly from disk (edit questions.json -> refresh)
 *  - build: copies them into dist/courses so they get deployed and cached offline
 */
function coursesPlugin(): Plugin {
  return {
    name: 'courses',
    configureServer(server) {
      server.middlewares.use('/courses', (req, res, next) => {
        const rel = decodeURIComponent((req.url ?? '/').split('?')[0]);
        const file = path.join(COURSES_DIR, rel);
        if (!file.startsWith(COURSES_DIR) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return next();
        if (file.endsWith('.json')) res.setHeader('Content-Type', 'application/json; charset=utf-8');
        fs.createReadStream(file).pipe(res);
      });
    },
    generateBundle() {
      const walk = (dir: string): string[] =>
        fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
          e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)],
        );
      for (const file of walk(COURSES_DIR).filter(isCourseDataFile)) {
        this.emitFile({
          type: 'asset',
          fileName: 'courses/' + path.relative(COURSES_DIR, file).replaceAll('\\', '/'),
          source: fs.readFileSync(file),
        });
      }
    },
  };
}

export default defineConfig({
  // Relative base so the built app works from any URL (e.g. GitHub Pages /study_app/).
  base: './',
  plugins: [
    coursesPlugin(),
    VitePWA({
      registerType: 'autoUpdate', // a new version is picked up automatically when you open the app online
      manifest: {
        name: 'אפליקציית לימוד',
        short_name: 'לימוד',
        lang: 'he',
        dir: 'rtl',
        display: 'standalone',
        start_url: './',
        background_color: '#f6f7fb',
        theme_color: '#3b5bdb',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // Cache the app code + all course JSON so everything works offline.
        globPatterns: ['**/*.{js,css,html,json,png,woff2}'],
      },
    }),
  ],
});
