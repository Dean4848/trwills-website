# TRWILLS Technology website

Corporate website for TRWILLS Technology and its payments platform, Tapay Liberia.
It is a static site built with [Vite](https://vite.dev): plain HTML, CSS and a little JavaScript, with no framework and no runtime dependencies.

## Run it locally

```bash
npm install
npm run dev        # dev server at http://localhost:5173
npm run build      # production build into dist/
npm run preview    # serve dist/ locally
```

Node 18 or newer is needed.

## Structure

| Path | What it is |
| --- | --- |
| `index.html`, `solutions.html`, `merchants.html`, `partners.html`, `about.html`, `contact.html`, `privacy.html`, `terms.html`, `cookies.html`, `404.html` | Pages |
| `partials/` | Shared header, footer, icons and hero illustration, inserted at build time with `<!-- @include name -->` |
| `src/styles.css` | All styles. Brand colours are at the top as CSS variables |
| `src/main.js` | Mobile menu, header shadow, contact form |
| `public/assets/` | Logo (original `.webp`, full `.png`, web `640` sizes, white reverse for dark backgrounds), favicon, app icon |
| `vite.config.js` | Page list, the include plugin, and the `SITE` values (email, phone, address) |

Brand palette (from the logo): navy `#0A1E3A`, teal `#00B5A6`, dark teal `#006B63`, white.
On white backgrounds, text uses dark teal, because bright teal text is too low-contrast to read.

## Before launch: placeholders to fill in

Anything still to fill in shows on the page with a yellow **PLACEHOLDER** tag or a dashed outline. Search the code for `placeholder` / `PLACEHOLDER` to find them.

- `vite.config.js` → `SITE.email` and `SITE.phone`. The email is currently `contact@example.com`. The address is set to GSA Road Junction, Monrovia.
- Home → "By numbers" figures are set (400 merchants, 500 POS, 120,000 cards linked to wallets, 2 counties); keep them up to date.
- Merchants → pricing was removed for now; add it back when ready. Check whether the weekly raffle needs a permit or published rules in Liberia.
- Partners → keep written permission on file for the MTN Liberia, Orange Liberia and Central Bank of Liberia logos; update the licence block once the CBL licence is granted.
- About → company story and leadership sections were removed; add them when ready.
- Legal pages (`privacy.html`, `terms.html`, `cookies.html`) → effective date 01 January 2027. Terms of use still need the legal name and registration number. Have a Liberian lawyer review them. If you add analytics or any cookie, update the cookie policy first.
- Footer → company registration and licence details.
- Confirm that naming LEC, MTN Mobile Money, Orange Money and Newland NB55 on a public site is agreed with each company.

## Contact form

There is no backend. Submitting the form opens the visitor's email app with the message filled in, addressed to `SITE.email`.
For a real inbox flow, point the form at a form service (Formspree, Basin, Netlify Forms) or a Supabase Edge Function.

## Hosting

`dist/` is plain static files and can go on any static host (Vercel, Netlify, GitHub Pages, Cloudflare Pages, IONOS web hosting).
Nothing has been deployed, and DNS for trwills.com has not been changed.
