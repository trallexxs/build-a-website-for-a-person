# SITORA — Jewellery of Bukhara

Website for a jewellery boutique next to the **Sitorai Mohi-Khosa** summer palace in Bukhara.
Editorial, monochrome, type-led style. Plain HTML/CSS/JS, no build step.

## Run it
Open `index.html` through any static server (for example GitHub Pages, Netlify, or `python3 -m http.server`).

## Studio (built-in editor)
A **STUDIO** button sits in the bottom-left corner (shortcut: Ctrl/⌘ + E).

| Tab | What you can change |
|---|---|
| Pages | Build plan, one page at a time |
| Templates | Hero layout (Editorial / Mosaic / Lookbook), header, product grid, products per row |
| Style | Theme, accent colour, headline font, brand name, logo spacing, corner radius, currency |
| Content | Edit any text directly on the page, replace any image, show/hide and reorder sections |
| Products | Name, price, label, category, drawing, sizes, description; add or delete pieces |

Changes are saved in your browser. **Export** downloads `site-config.json`; put that file next to `index.html`
in this repo and every visitor sees your design. Add `?live` to the URL to hide the Studio.

## Files
- `index.html` — page structure
- `assets/css/style.css` — site design
- `assets/js/app.js` — products, drawings, interactions
- `assets/css/studio.css`, `assets/js/studio.js` — the Studio editor

## Pages
1. Home ✅  2. Collection  3. Product  4. The Palace story  5. Visit & contact  6. Bag & checkout
