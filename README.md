# Editing your website

Unzip, then in VS Code use File > Open Folder and choose `cas-website`.
Save, then open `index.html` in a browser (refresh to see changes).

## Files

| File | What it holds | Edit? |
|---|---|---|
| `js/data.js` | Projects, contacts, social links, architect, client quotes, changing words | Yes, mostly here |
| `index.html` | Studio text, services, How We Work, footer, page title | Yes, text only |
| `css/style.css` | Colours and design | Only colours |
| `js/app.js` | How the site works | No |
| `images/` | Your photos | Add and replace files |

## Change before publishing (`js/data.js`)

- `phone`, `whatsapp`, `viber`: replace 980-000-0000. Keep the formats, with country code 977.
- `email`, `youtube`, `facebook`, `instagram`: your real addresses.
- `mapUrl`: your office pin link from Google Maps.
- `architect`: `name` and `nec`. To change the photo, replace `images/architect.jpg` (square works best).
- `testimonials`: real quotes with permission, then set `sample:false`. Photos go in `images/clients/`.
- `projects`: real titles, details and images. Delete any project you did not do. Projects without media show stock photos and generated plans.

## Text in `index.html`

Search (Ctrl+F) for the words you see on screen and change only the text between `>` and `<`.
The page title and description are at the top. The map coordinates are under `id="mark"`.
For a link preview image, follow the `og:image` comment at the top.

## Colours (top of `css/style.css`)

`--gold`, `--gold-ink`, `--ink` (text), `--bg` (background), `--navy` (logo). The `html.dark` line is for dark mode.

## Do not change

- Anything inside `id="..."`, `class="..."` or `data-...`
- The long logo code near the top of `<body>` (`casNavy`, `casGold`)
- Field names such as `title:` or `gallery:` (change only the value after the colon)
- Quotes, commas and brackets in `data.js`: one missing mark can stop the whole site
- The order of the two `<script>` lines
- `js/app.js`

A new project category also needs a new filter button in `index.html`.

## Images

- Use JPG or WebP, about 1600 px wide and under 400 KB each.
- File names: lowercase, no spaces. Capital letters must match exactly once the site is online.

## Publishing

Upload the whole folder, keeping its structure. Keep a backup copy before you edit.
