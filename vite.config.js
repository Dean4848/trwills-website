import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, basename } from 'node:path';
import nunjucks from 'nunjucks';
import { Marked } from 'marked';

const root = fileURLToPath(new URL('.', import.meta.url));
const contentDir = resolve(root, 'content');
const templatesDir = resolve(root, 'templates');

// Each page file at the project root is built from one content file.
// The content files are what the admin portal (/admin) edits.
const pages = {
  index: { content: 'pages/home.json', template: 'page.njk', path: '/' },
  solutions: { content: 'pages/solutions.json', template: 'page.njk' },
  merchants: { content: 'pages/merchants.json', template: 'page.njk' },
  partners: { content: 'pages/partners.json', template: 'page.njk' },
  about: { content: 'pages/about.json', template: 'page.njk' },
  contact: { content: 'pages/contact.json', template: 'page.njk' },
  privacy: { content: 'legal/privacy.json', template: 'legal.njk' },
  terms: { content: 'legal/terms.json', template: 'legal.njk' },
  cookies: { content: 'legal/cookies.json', template: 'legal.njk' },
  404: { content: 'pages/not-found.json', template: 'page.njk', noindex: true },
};

const readJson = (file) => JSON.parse(readFileSync(resolve(contentDir, file), 'utf8'));

/** Replace {{email}}, {{phone}} and {{address}} in editor text with the values from Site settings. */
const fillTokens = (text, site) =>
  String(text ?? '').replace(/\{\{\s*(email|phone|address)\s*\}\}/g, (_, k) => site.contact?.[k] ?? '');

const stripTags = (html) => html.replace(/<[^>]+>/g, '');
const dropNumber = (text) => text.replace(/^\s*\d+[.)]\s*/, '');
const slug = (html) =>
  dropNumber(stripTags(html))
    .toLowerCase()
    .replace(/&[a-z#0-9]+;/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Legal pages: Markdown body with ids on headings and a table of contents from the ## headings. */
function renderLegal(body, site) {
  const toc = [];
  const md = new Marked({
    renderer: {
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        if (depth > 3) return `<h${depth}>${inner}</h${depth}>\n`;
        const id = slug(inner);
        if (depth === 2) toc.push({ id, text: dropNumber(stripTags(inner)).replace(/&amp;/g, '&').replace(/&#39;/g, "'") });
        return `<h${depth} id="${id}">${inner}</h${depth}>\n`;
      },
    },
  });
  const html = md
    .parse(fillTokens(body, site))
    .replace(/<table>/g, '<div class="table-wrap"><table>')
    .replace(/<\/table>/g, '</table></div>');
  return { html, toc };
}

function makeEnv(site) {
  const env = new nunjucks.Environment(new nunjucks.FileSystemLoader(templatesDir, { noCache: true }), {
    autoescape: true,
  });
  const md = new Marked();
  env.addFilter('md', (v) => new nunjucks.runtime.SafeString(md.parse(fillTokens(v, site))));
  env.addFilter('mdi', (v) => new nunjucks.runtime.SafeString(md.parseInline(fillTokens(v, site))));
  return env;
}

function renderPage(name) {
  const def = pages[name];
  const site = readJson('site.json');
  const page = readJson(def.content);
  const ctx = {
    site,
    page,
    current: def.path ?? `/${name}.html`,
    year: String(new Date().getFullYear()),
    noindex: !!def.noindex,
  };
  if (def.template === 'legal.njk') ctx.legal = renderLegal(page.body, site);
  return makeEnv(site).render(def.template, ctx);
}

function contentPages() {
  return {
    name: 'content-pages',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        const name = basename(ctx.filename, '.html');
        return pages[name] ? renderPage(name) : html;
      },
    },
    configureServer(server) {
      // Reload the browser when a content file or template changes (for example, after saving in /admin).
      server.watcher.add([contentDir, templatesDir]);
      const reload = (file) => {
        if (file.startsWith(contentDir) || file.startsWith(templatesDir)) server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('change', reload);
      server.watcher.on('add', reload);
    },
  };
}

export default defineConfig({
  plugins: [contentPages()],
  build: {
    rollupOptions: {
      input: Object.fromEntries(Object.keys(pages).map((p) => [p, resolve(root, `${p}.html`)])),
    },
  },
});
