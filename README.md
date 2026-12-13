# Nagini Yoga & Personal Training — Website

Static site for Nagini Yoga & Personal Training (Eudoxia Hannl, Reading, UK).
No build step: plain HTML/CSS/JS served as-is.

## Structure
- `*.html` — pages (home, personaltraining, yoga, group, training, workshop, retreat, recipes + 3 recipe pages, seca, Terms of Service, index splash)
- `style.css`, `menu.css`, `formcarry-container.css` — styles (brand palette lives in `:root` custom properties at the top of `style.css`)
- `partials/` — shared HTML fragments (`header.html` menu, `footer.html`), injected at runtime by `includes.js`
- `includes.js` — partial loader, mobile menu toggle, and delegated handlers for booking buttons (`data-calendly`) and the recipes show-more (`data-showmore`)
- `404.html` — branded GitHub Pages 404 page (`noindex`)
- `pic/`, `energy balls/`, `salad/`, `lemon&ginger chicken/` — images
- Private/internal assets (PSD, DOCX, PDF, license files) live **outside** the repo in `../PT-private-assets/`

## Local preview
Run a local server: `python -m http.server 8000` then visit http://localhost:8000.
**Do not open files directly via `file://`** — the shared header/footer are loaded with `fetch()`,
which browsers block on `file://` URLs (pages would render without menu/footer).

## Deploy
GitHub Pages from this repo (`master` branch, site root). Pushing to `master` publishes the site.
Note: `form-process.php` was removed — GitHub Pages cannot execute PHP. Any future contact form should use Formcarry/Formspree or a mailto link.

## Conventions
- One commit per logical change group; descriptive messages (no single-word commits).
- Booking buttons use Calendly (`calendly.com/eudoxia87`) via `data-calendly="<event url>"` + `href` fallback; the delegated listener in `includes.js` opens the popup only once Calendly's script has loaded, otherwise the href navigates. Don't reintroduce inline `onclick`.
- All pages carry Open Graph + Twitter Card meta; keep `og:image` in sync when swapping hero images.
- Shared header/menu/footer live in `partials/` and are injected via `includes.js` — edit the partial once, not each page. Trade-off: they are not present without JavaScript (search engines still index injected links, but no-JS visitors see no nav).
