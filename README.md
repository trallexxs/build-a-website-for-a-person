# SITORA — Jewellery of Bukhara

Website for a jewellery boutique next to the **Sitorai Mohi-Khosa** summer palace in Bukhara.
Suzani style: bazaar colours, turning medallions, price stickers and stitched cards. Plain HTML/CSS/JS, no build step.

Repository: https://github.com/trallexxs/build-a-website-for-a-person

## Run it
Open `index.html` through any static server (for example GitHub Pages, Netlify, or `python3 -m http.server`).

## Studio (built-in editor)
A **STUDIO** button sits in the bottom-left corner (shortcut: Ctrl/⌘ + E).

| Tab | What you can change |
|---|---|
| Pages | Build plan, one page at a time |
| Templates | Opening screen (Medallions / Sticker wall), product cards (Stitched / Iwan arch / Clean), cards per row, welcome ribbons; link to Design Directions (`variations.html`) |
| Style | Palette (4) or your own three colours, headline font, motion, brand name, logo spacing, corner radius, currency |
| Content | Edit any text directly on the page, show/hide and reorder sections |
| Products | Link to the Admin panel |

Changes are saved in your browser. **Export** downloads `site-config.json`; put that file next to `index.html`
in this repo and every visitor sees your design.
Visitors never see the Studio: it appears only on a device where you created the admin PIN, or after you open the site once with `?studio` at the end of the address. Add `?live` to hide it again on your own device.

## Languages
English, Русский and O‘zbekcha. Visitors switch in the header or the menu; the site also picks the visitor's browser language.
All shop text lives in `assets/js/i18n.js`: add a language by copying the `ru` block, translating it and adding its code to `LANGS`.
Studio → Content edits page text for the language that is currently selected. Product names and descriptions are translated in Admin.

## Admin panel — `admin.html`
Open `/admin.html`, create a PIN, then:
- **Overview** — live products, low stock, sold out, items without photos, stock value, open orders, sales of the last 30 days, a "needs attention" list, recent activity, sales chart, best sellers.
- **Products** — search, filter (live, draft, hidden, low stock, sold out, no photo, missing translation), sort, bulk actions, change stock with − / +, drop photos straight onto a row.
  The editor has photo upload with drag-to-reorder (1st photo = main, 2nd = hover), price, old price, stock, label, sizes, material, stone, English / Russian / Uzbek name and description, and Live / Draft / Hidden status.
- **Photos** — every uploaded photo with size, where it is used and whether it is published.
- **Orders** — visitors send orders to WhatsApp or Telegram with a reference (SIT-XXXXX). Record them here; *Paid* takes pieces out of stock, *Cancelled* puts them back.
- **Activity** — every change, with time.
- **Website → Design** — everything in Studio's Templates and Style tabs, plus sections (show, hide, reorder), beside a live preview (desktop / phone, EN / RU / UZ).
- **Website → Page text** — every text on the page in English, Russian and Uzbek, with search and reset; clicking a field finds it in the preview.
- **Website → Boutique** — opening hours and closed days (drive the "Open now" badge), map place and zoom, WhatsApp, Telegram, Instagram, e-mail.
- Each product can also choose its card colour and be pinned as a sticker on the opening screen.
- **Settings** — GitHub publishing, PIN, backup and restore.

Changes are drafts on your computer until you press **Publish**: photos go to `uploads/`, products to `data/catalog.json`,
the Studio design to `site-config.json`, all committed to this repository with your GitHub token.

## Files
- `index.html` — page structure
- `assets/css/style.css` — site design
- `assets/js/app.js` — products, drawings, interactions
- `assets/css/studio.css`, `assets/js/studio.js` — the Studio editor
- `admin.html`, `assets/css/admin.css`, `assets/js/admin.js` — the Admin panel; `assets/js/admin-site.js` — its Website views
- `variations.html`, `assets/css/variations.css`, `assets/js/variations.js` — the five design directions
- `assets/js/store.js` — shared product/photo storage and publishing format
- `assets/js/i18n.js` — translations

## Pages
1. Home ✅  2. Collection  3. Product  4. The Palace story  5. Visit & contact  6. Bag & checkout
