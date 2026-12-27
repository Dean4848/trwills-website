# TRWILLS Technology website

Corporate website for TRWILLS Technology and its payments platform, Tapay Liberia.
It is a static site built with [Vite](https://vite.dev). Every word, number, link and picture lives in content files that you edit in the **admin portal** at `/admin/`, with no code.

## Editing the website (admin portal)

The admin portal is [Decap CMS](https://decapcms.org). It has three areas:

- **Pages**: Home, Solutions, For merchants, Partners & banks, About, Contact, and the 404 page. Each page has a browser tab title, a search description, a top banner and a list of **sections**. You can edit any section, switch it off, drag it to a new place, delete it, or add a new one from 12 section types (feature tiles, cards, feature blocks, big numbers, logos, steps, licence block, text and more).
- **Legal pages**: Privacy notice, Terms of use and Cookie policy, written in a normal text editor. Each "Heading 2" becomes an entry in the "On this page" list.
- **Site settings**: logo, email, phone and office address, top menu, the banner above the footer, footer columns and small print.

Pictures you upload go in `public/uploads/`.
In any text box, `{{email}}`, `{{phone}}` and `{{address}}` are replaced with the values from Site settings, so you only change them in one place.

### On this computer

```bash
npm install
npm run admin
```

Then open http://localhost:5173/admin/ and click **Login** (no password is needed in local mode).
When you click **Publish**, the change is saved to the file in `content/` straight away and the site at http://localhost:5173 reloads with it.
Local saves are not online until you commit and push them with git.

### Online (once the site is hosted)

Open https://trwills.com/admin/ and log in with GitHub. Each **Publish** saves a commit to the `main` branch of `Dean4848/trwills-website`, and the host rebuilds the site in about a minute.
Login needs a GitHub OAuth step on the host. See "Hosting" below.

## Run it locally (developers)

```bash
npm run dev        # site only, at http://localhost:5173
npm run admin      # site plus the local admin backend (port 8081)
npm run build      # production build into dist/
npm run preview    # serve dist/ locally
```

Node 18 or newer is needed.

## Structure

| Path | What it is |
| --- | --- |
| `content/site.json` | Site settings: logo, contact details, menu, footer |
| `content/pages/*.json` | One file per page: banner and sections |
| `content/legal/*.json` | Legal pages; the body is Markdown |
| `templates/` | Nunjucks templates: `layout.njk`, `page.njk`, `legal.njk`, `macros.njk`, `partials/`, and one file per section type in `sections/` |
| `public/admin/` | The admin portal. `cms.js` defines every form and field |
| `public/uploads/` | Pictures uploaded in the admin |
| `index.html`, `solutions.html` … `404.html` | Short entry stubs. The build replaces each one with its page from `content/` |
| `src/styles.css` | All styles. Brand colours are at the top as CSS variables |
| `src/main.js` | Mobile menu, header shadow, contact form |
| `vite.config.js` | Which content file builds which page, plus the template and Markdown setup |

To add a new **section type**: add `templates/sections/<type>.njk` and a matching entry in `SECTION_TYPES` in `public/admin/cms.js`.
The admin cannot yet create new **pages**. Adding one takes a stub `.html`, an entry in `pages` in `vite.config.js`, a content file, and a line in `cms.js`.

Brand palette (from the logo): navy `#0A1E3A`, teal `#00B5A6`, dark teal `#006B63`, white.
On white backgrounds, text uses dark teal, because bright teal text is too low-contrast to read.

## Before launch: placeholders to fill in

Anything still to fill in shows on the page with a yellow **PLACEHOLDER** tag. All of these can be changed in the admin.

- Site settings → email and phone. The email is currently `contact@example.com`. The address is set to GSA Road Junction, Monrovia.
- Site settings → footer small print (company registration and licence details).
- Home → "By numbers" figures (400 merchants, 500 POS, 120,000 cards linked to wallets, 2 counties); keep them up to date.
- Merchants → pricing was removed for now. Check whether the weekly raffle needs a permit or published rules in Liberia.
- Partners → keep written permission on file for the MTN Liberia, Orange Liberia and Central Bank of Liberia logos; update the licence block once the CBL licence is granted.
- About → company story and leadership can be added back as new sections when ready.
- Legal pages → effective date 01 January 2027. Have a Liberian lawyer review them. If you add analytics or any cookie, update the cookie policy first.
- Confirm that naming LEC, MTN Mobile Money, Orange Money and Newland NB55 on a public site is agreed with each company.

## Contact form

There is no backend. Submitting the form opens the visitor's email app with the message filled in, addressed to the email in Site settings.
For a real inbox flow, point the form at a form service (Formspree, Basin, Netlify Forms) or a Supabase Edge Function.

## Hosting

`dist/` is plain static files. The admin needs a host that rebuilds on each push to GitHub, and a GitHub login step:

- **Netlify** (simplest): connect the repo, build command `npm run build`, publish folder `dist`. Under Site configuration → Access & security → OAuth, add a GitHub OAuth app. Decap's GitHub login then works with no extra code.
- **Vercel** or **Cloudflare Pages**: same build settings, plus a small OAuth function (for example `decap-proxy`), with `base_url` added to the backend in `public/admin/cms.js`.

`robots.txt` tells search engines not to index `/admin/`.
Nothing has been deployed, and DNS for trwills.com has not been changed.
