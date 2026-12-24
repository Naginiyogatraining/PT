# Nagini Yoga & Personal Training — Website

Static HTML/CSS website for Nagini Yoga and Personal Training (Eudoxia Hannl, Reading, UK).
Built as a Vite multi-page app: the 14 HTML files in the repo root are the pages and stay the
source of truth; `npm run build` bundles them into `dist/` (hashed CSS/JS/images, `partials/`
copied through). The source files also still work with any plain static file server.

## Pages

| File | Purpose |
|---|---|
| `index.html` | Splash page |
| `home.html` | Main landing page |
| `training.html` | Training types overview |
| `personaltraining.html` | Personal training |
| `yoga.html` | Yoga / Pilates |
| `group.html` | Group classes & workout plans |
| `workshop.html` | Workshops |
| `retreat.html` | Yoga retreat |
| `energyballs.html` | Energy balls recipe |
| `recipes.html` | Recipes overview |
| `PomegranateSalad.html` | Pomegranate salad recipe |
| `lemongingerchicken.html` | Lemon ginger chicken recipe |
| `secabodycompositionanalysis.html` | Seca body composition analysis |
| `tou.html` | Terms of service |

Booking buttons open Calendly popups (`calendly.com/eudoxia87/...`).

## Web app

```sh
npm install        # once
npm run dev        # dev server with HMR
npm run build      # bundle to dist/ (14 HTML + hashed assets + partials/)
npm run preview    # serve dist/ on :8124
npm test           # Playwright E2E against dist (system Chrome)
npm run test:dist  # pixel gate: dist vs v3-p6 baselines, 28 shots @ 0% diff
```

Port map: `:8123` serves the source files and is what the verification scripts
in `scripts/pt-verify/` (`check.cjs`, `menu-test.cjs`, `shots.cjs`, `diff.cjs`)
expect; `:8124` serves the built `dist/` via `vite preview`. `npm run test:dist`
needs the `v3-p6-desktop`/`v3-p6-mobile` baselines under
`%TEMP%\opencode\uicomp\` (override with `--desktop`/`--mobile`); it never
regenerates them — re-capture from the source server with `shots.cjs` if they go
missing.

## Local preview

Any static file server works, for example:

```sh
npx serve .
# or
python -m http.server 8000
```

Then open `http://localhost:8000` (or the port shown) in a browser.
