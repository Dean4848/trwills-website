/* TRWILLS website admin portal (Decap CMS).
 * Every form below edits one file in content/. Saving commits the change to GitHub
 * (or, when running locally with `npm run admin`, writes the file on this computer).
 */
(function () {
  // ---- Field helpers -------------------------------------------------------
  const TEXT_HINT = 'You can use **bold**, [link text](/page.html), and {{email}}, {{phone}} or {{address}}.';
  const str = (name, label, extra) => Object.assign({ name, label, widget: 'string', required: false }, extra);
  const txt = (name, label, extra) => Object.assign({ name, label, widget: 'text', required: false, hint: TEXT_HINT }, extra);
  const bool = (name, label, def, extra) => Object.assign({ name, label, widget: 'boolean', default: def, required: false }, extra);
  const img = (name, label, extra) => Object.assign({ name, label, widget: 'image', required: false, choose_url: true }, extra);
  const md = (name, label, extra) => Object.assign({ name, label, widget: 'markdown', required: false, buttons: ['bold', 'italic', 'link', 'heading-two', 'heading-three', 'bulleted-list', 'numbered-list'], editor_components: [], hint: TEXT_HINT }, extra);
  const select = (name, label, options, def, extra) => Object.assign({ name, label, widget: 'select', options, default: def, required: false }, extra);
  const strings = (name, label, itemLabel) => ({ name, label, widget: 'list', required: false, field: { name: 'item', label: itemLabel || 'Item', widget: 'string' } });
  const list = (name, label, fields, extra) => Object.assign({ name, label, widget: 'list', required: false, fields }, extra);
  const obj = (name, label, fields, extra) => Object.assign({ name, label, widget: 'object', fields }, extra);
  const link = (name, label) => str(name || 'link', label || 'Link', { hint: 'A page such as /contact.html, a section such as /solutions.html#pos, or a full web address.' });

  const ICONS = [
    ['pos', 'POS terminal'], ['card', 'Card'], ['nfc', 'Contactless'], ['phone', 'Phone / mobile money'],
    ['bolt', 'Lightning'], ['chart', 'Chart'], ['shield', 'Shield'], ['school', 'School'], ['qr', 'QR code'],
    ['bulb', 'Light bulb'], ['dash', 'Dashboard'], ['bank', 'Bank'], ['store', 'Shop'], ['support', 'Headset'],
    ['receipt', 'Receipt'], ['link', 'Link'], ['ticket', 'Ticket'], ['mail', 'Email'], ['pin', 'Map pin'], ['arrow', 'Arrow'],
  ].map(([value, label]) => ({ value, label }));
  const icon = (def) => select('icon', 'Icon', ICONS, def || 'pos');

  const BUTTON_STYLES = [
    { value: 'teal', label: 'Teal (main)' },
    { value: 'outline', label: 'Outline (on dark background)' },
    { value: 'white', label: 'White' },
    { value: 'navy', label: 'Navy' },
    { value: 'outline-dark', label: 'Outline (on light background)' },
  ];
  const buttons = (name, label) => list(name || 'buttons', label || 'Buttons', [str('label', 'Button text'), link(), select('style', 'Style', BUTTON_STYLES, 'teal')], { summary: '{{fields.label}}' });

  // Fields every section has.
  const sectionBase = [
    bool('show', 'Show this section on the page', true, { hint: 'Turn off to hide the section without deleting it.' }),
    select('background', 'Background', [{ value: 'white', label: 'White' }, { value: 'grey', label: 'Light grey' }, { value: 'navy', label: 'Navy' }], 'white'),
    select('align', 'Heading alignment', [{ value: 'left', label: 'Left' }, { value: 'center', label: 'Centre' }], 'left'),
    str('eyebrow', 'Small label above the title'),
    str('title', 'Section title'),
    txt('lead', 'Intro text'),
    str('anchor', 'Section ID (optional)', { hint: 'Lets other pages link here, e.g. "pricing" makes /page.html#pricing.' }),
  ];
  const sectionType = (name, label, fields, summary) => ({ name, label, widget: 'object', summary: summary || '{{fields.title}}', fields: sectionBase.concat(fields) });

  const SECTION_TYPES = [
    sectionType('tiles', 'Feature tiles (icon, title, text)', [
      select('columns', 'Tiles per row', ['3', '4'], '4'),
      list('items', 'Tiles', [icon(), str('title', 'Title'), txt('text', 'Text')], { summary: '{{fields.title}}' }),
    ]),
    sectionType('cards', 'Cards (icon, title, text, optional link)', [
      list('items', 'Cards', [icon(), str('title', 'Title'), txt('text', 'Text'), link('link', 'Link (optional, makes the whole card clickable)'), str('id', 'Card ID (optional)', { hint: 'For links such as /merchants.html#retail.' })], { summary: '{{fields.title}}' }),
    ]),
    sectionType('details', 'Feature blocks (large, alternating left and right)', [
      list('items', 'Blocks', [
        str('id', 'Block ID', { hint: 'Used in links, e.g. "pos" makes /solutions.html#pos. Lowercase, no spaces.' }),
        str('eyebrow', 'Small label above the title'),
        str('title', 'Title'),
        txt('tagline', 'Highlighted line (optional)'),
        txt('text', 'Main text'),
        list('badges', 'Status badges (optional)', [str('text', 'Badge text'), select('status', 'Colour of the dot', [{ value: 'live', label: 'Teal (live)' }, { value: 'soon', label: 'Amber (coming soon / in process)' }], 'live')], { summary: '{{fields.text}}' }),
        strings('points', 'Ticked points', 'Point'),
        str('button_label', 'Button text'),
        link('button_link', 'Button link'),
        icon(),
        select('colour', 'Picture panel colour', [{ value: 'navy', label: 'Navy' }, { value: 'teal', label: 'Teal' }], 'navy'),
        img('image', 'Picture (optional, replaces the icon)'),
      ], { summary: '{{fields.title}}' }),
    ]),
    sectionType('audience', 'Two big panels (e.g. businesses / partners)', [
      list('panels', 'Panels', [
        select('colour', 'Colour', [{ value: 'navy', label: 'Navy' }, { value: 'teal', label: 'Teal' }], 'navy'),
        icon('store'), str('eyebrow', 'Small label'), str('title', 'Title'), txt('text', 'Text (optional)'),
        strings('points', 'Ticked points', 'Point'), str('button_label', 'Button text'), link('button_link', 'Button link'),
      ], { summary: '{{fields.title}}' }),
    ]),
    sectionType('sectors', 'Coloured boxes (e.g. types of business)', [
      list('items', 'Boxes', [icon('store'), str('title', 'Title'), txt('text', 'Text'), link('link', 'Link (optional)')], { summary: '{{fields.title}}' }),
    ]),
    sectionType('numbers', 'Big numbers (e.g. merchants live)', [
      list('items', 'Numbers', [str('value', 'Number', { hint: 'e.g. 400 or 120,000' }), str('label', 'Label')], { summary: '{{fields.value}} {{fields.label}}' }),
    ]),
    sectionType('trust', 'Row of short highlights', [
      list('items', 'Highlights', [icon('shield'), str('text', 'Text')], { summary: '{{fields.text}}' }),
    ]),
    sectionType('steps', 'Numbered steps', [
      list('items', 'Steps', [str('title', 'Title'), txt('text', 'Text')], { summary: '{{fields.title}}' }),
    ]),
    sectionType('logos', 'Logos (partners)', [
      list('items', 'Logos', [img('image', 'Logo'), str('name', 'Name (shown under the logo)'), link('link', 'Link (optional)')], { summary: '{{fields.name}}' }),
    ]),
    sectionType('licence', 'Licence / regulator block', [
      img('image', 'Logo'), str('image_alt', 'Logo description (for screen readers)'),
      str('badge', 'Status badge'),
      select('badge_status', 'Badge dot colour', [{ value: 'live', label: 'Teal (granted)' }, { value: 'soon', label: 'Amber (in process)' }], 'soon'),
      txt('text', 'Main text'), txt('note', 'Small print'),
    ]),
    sectionType('text', 'Text with title on the left (e.g. mission)', [
      md('body', 'Text'),
    ]),
    sectionType('contact', 'Contact form and contact details', [
      str('form_title', 'Form title'),
      str('topic_label', 'Label for the topic list'),
      strings('topics', 'Topics visitors can choose', 'Topic'),
      txt('consent', 'Consent checkbox text'),
      str('button_label', 'Send button text'),
      txt('note', 'Small print under the button'),
      list('items', 'Contact details', [
        icon('mail'), str('title', 'Title'),
        select('kind', 'Show', [{ value: 'email', label: 'Email from Site settings' }, { value: 'phone', label: 'Phone from Site settings' }, { value: 'address', label: 'Address from Site settings' }, { value: 'text', label: 'Custom text' }], 'text'),
        txt('text', 'Custom text (only if "Custom text" is chosen)'),
        bool('placeholder', 'Mark as placeholder', false),
        str('id', 'ID (optional)'),
      ], { summary: '{{fields.title}}' }),
    ], '{{fields.form_title}}'),
  ];

  const hero = obj('hero', 'Top banner', [
    select('style', 'Banner style', [{ value: 'large', label: 'Large (home page, with illustration)' }, { value: 'page', label: 'Standard page banner' }], 'page'),
    str('eyebrow', 'Small label above the title'),
    str('title', 'Title'),
    str('highlight', 'Second line in teal (optional)'),
    txt('text', 'Text'),
    buttons(),
    bool('show_illustration', 'Show the payment illustration (large banner only)', true),
    img('image', 'Picture instead of the illustration (large banner only, optional)'),
    str('image_alt', 'Picture description (for screen readers)'),
  ]);

  const pageFields = [
    str('title', 'Browser tab title', { required: true }),
    txt('description', 'Search engine description', { hint: 'One or two sentences shown in Google results.' }),
    hero,
    { name: 'sections', label: 'Sections', widget: 'list', required: false, types: SECTION_TYPES, hint: 'Add, remove, drag to reorder, or switch a section off.' },
  ];
  const pageFile = (name, label, file) => ({ name, label, file, fields: pageFields });

  const legalFields = [
    str('tab_title', 'Browser tab title'),
    str('title', 'Page title', { required: true }),
    txt('description', 'Search engine description'),
    str('eyebrow', 'Small label above the title'),
    str('effective_date', 'Effective date', { hint: 'e.g. 01 January 2027' }),
    md('body', 'Text', { hint: 'Use "Heading 2" for each numbered section; these build the "On this page" list. ' + TEXT_HINT }),
  ];

  const linkList = (name, label) => list(name, label, [str('label', 'Text'), link()], { summary: '{{fields.label}}' });

  CMS.init({
    config: {
      load_config_file: false,
      backend: { name: 'github', repo: 'Dean4848/trwills-website', branch: 'main', commit_messages: { update: 'content: update {{collection}} "{{slug}}"', uploadMedia: 'content: upload {{path}}' } },
      local_backend: true,
      site_url: 'https://trwills.com',
      display_url: 'https://trwills.com',
      logo_url: '/assets/trwills-mark.png',
      media_folder: 'public/uploads',
      public_folder: '/uploads',
      editor: { preview: false },
      collections: [
        {
          name: 'pages', label: 'Pages', delete: false, editor: { preview: false },
          files: [
            pageFile('home', 'Home', 'content/pages/home.json'),
            pageFile('solutions', 'Solutions', 'content/pages/solutions.json'),
            pageFile('merchants', 'For merchants', 'content/pages/merchants.json'),
            pageFile('partners', 'Partners & banks', 'content/pages/partners.json'),
            pageFile('about', 'About', 'content/pages/about.json'),
            pageFile('contact', 'Contact', 'content/pages/contact.json'),
            pageFile('not-found', 'Page not found (404)', 'content/pages/not-found.json'),
          ],
        },
        {
          name: 'legal', label: 'Legal pages', delete: false, editor: { preview: false },
          files: [
            { name: 'privacy', label: 'Privacy notice', file: 'content/legal/privacy.json', fields: legalFields },
            { name: 'terms', label: 'Terms of use', file: 'content/legal/terms.json', fields: legalFields },
            { name: 'cookies', label: 'Cookie policy', file: 'content/legal/cookies.json', fields: legalFields },
          ],
        },
        {
          name: 'settings', label: 'Site settings', delete: false, editor: { preview: false },
          files: [
            {
              name: 'site', label: 'Logo, contact details, menu, footer', file: 'content/site.json',
              fields: [
                str('site_name', 'Company name'),
                img('logo', 'Logo (for light backgrounds)'),
                img('logo_reverse', 'Logo (white, for the dark footer)'),
                img('share_image', 'Picture shown when the site is shared'),
                obj('contact', 'Contact details', [str('email', 'Email'), str('phone', 'Phone'), str('address', 'Office address')]),
                obj('nav', 'Top menu', [linkList('links', 'Menu links'), obj('button', 'Menu button', [str('label', 'Button text'), link()])]),
                obj('cta', 'Banner above the footer', [bool('show', 'Show this banner', true), str('eyebrow', 'Small label'), str('title', 'Title'), txt('text', 'Text'), buttons()]),
                obj('footer', 'Footer', [
                  txt('tagline', 'Line under the logo'),
                  list('columns', 'Link columns', [str('title', 'Column title'), linkList('links', 'Links')], { summary: '{{fields.title}}' }),
                  str('contact_title', 'Title of the contact column'),
                  str('copyright', 'Copyright line (the year is added automatically)'),
                  txt('legal_note', 'Small print at the bottom'),
                  bool('legal_note_placeholder', 'Mark the small print as a placeholder', false),
                ]),
              ],
            },
          ],
        },
      ],
    },
  });
})();
