import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

// The 14 site pages — Vite MPA entries. Output: dist/<name>.html
const PAGES = [
  'index.html', 'home.html', 'training.html', 'personaltraining.html',
  'yoga.html', 'group.html', 'workshop.html', 'retreat.html',
  'energyballs.html', 'recipes.html', 'PomegranateSalad.html',
  'lemongingerchicken.html', 'secabodycompositionanalysis.html', 'tou.html',
];

const root = import.meta.dirname;

// partials/ + robots.txt + sitemap.xml are fetched/used at runtime,
// Vite never sees them — copy verbatim into dist.
function copyStatic() {
  return {
    name: 'copy-static',
    closeBundle() {
      fs.cpSync(path.join(root, 'partials'), path.join(root, 'dist', 'partials'), { recursive: true });
      for (const f of ['robots.txt', 'sitemap.xml']) {
        fs.copyFileSync(path.join(root, f), path.join(root, 'dist', f));
      }
    },
  };
}

// script.js / includes.js are classic scripts in source (check.cjs regexes
// depend on that). At build time only: tag them type="module" so Vite bundles
// them, and move includes.js's data-partials opt-in into an inline
// window.__NAGINI_PARTIALS__ (Vite strips non-standard attributes when it
// rewrites the tag). includes.js prefers the global, falls back to the
// attribute — source behaviour is unchanged.
function bundleClassicScripts() {
  return {
    name: 'bundle-classic-scripts',
    transformIndexHtml: {
      order: 'pre', // must run before Vite's internal HTML processing
      handler(html) {
        return html.replace(
          /<script src="\.\/(script|includes)\.js"([^>]*)>/g,
          (m, name, attrs) => {
            if (name === 'includes') {
              const dp = /data-partials="([^"]*)"/.exec(attrs);
              if (dp) return `<script>window.__NAGINI_PARTIALS__="${dp[1]}";</script><script type="module" src="./includes.js">`;
            }
            return `<script type="module" src="./${name}.js">`;
          },
        );
      },
    },
  };
}

export default defineConfig({
  plugins: [bundleClassicScripts(), copyStatic()],
  build: {
    rollupOptions: {
      input: Object.fromEntries(
        PAGES.map((p) => [p.replace(/\.html$/, ''), path.join(root, p)]),
      ),
    },
  },
});