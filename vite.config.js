import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, basename } from 'node:path';

const root = fileURLToPath(new URL('.', import.meta.url));

// Site-wide values. Anything marked PLACEHOLDER must be replaced before launch.
export const SITE = {
  email: 'contact@example.com', // PLACEHOLDER: replace with the real company inbox
  phone: '+231 (0) 000 000 000', // PLACEHOLDER
  address: 'Monrovia, Liberia', // PLACEHOLDER: full street address
  year: String(new Date().getFullYear()),
};

const pages = ['index', 'solutions', 'merchants', 'partners', 'about', 'contact', 'privacy', 'terms', 'cookies', '404'];

/** Tiny build-time templating: <!-- @include name --> and {{key}}, plus active nav state. */
function htmlPartials() {
  return {
    name: 'html-partials',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const file = basename(ctx.filename);
        let out = html;
        for (let i = 0; i < 3; i++) {
          out = out.replace(/<!--\s*@include\s+([\w-]+)\s*-->/g, (_, name) =>
            readFileSync(resolve(root, 'partials', `${name}.html`), 'utf8'),
          );
        }
        out = out.replace(/\{\{(\w+)\}\}/g, (m, key) => SITE[key] ?? m);
        const href = file === 'index.html' ? '/' : `/${file}`;
        out = out.split(`<a class="nav-link" href="${href}"`).join(`<a class="nav-link" href="${href}" aria-current="page"`);
        return out;
      },
    },
  };
}

export default defineConfig({
  plugins: [htmlPartials()],
  build: {
    rollupOptions: {
      input: Object.fromEntries(pages.map((p) => [p, resolve(root, `${p}.html`)])),
    },
  },
});
