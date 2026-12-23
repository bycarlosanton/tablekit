# TableKit

**Export any web table to Excel, CSV or Markdown.** A browser extension for Microsoft Edge, Firefox and Chrome (Manifest V3): copy and CSV are free with no row limit; a one-time **Pro** license sold on Gumroad adds Excel files with real numbers and dates, Markdown, JSON, a column picker, all tables in one workbook and web-app grids.

Everything runs in the browser. The extension has no server, no analytics and no dependencies; its only network request is the Gumroad license check.

- Website: https://bycarlosanton.github.io/tablekit/ (English) · https://bycarlosanton.github.io/tablekit/es/ (Español)
- Privacy policy: https://bycarlosanton.github.io/tablekit/privacy/

## Install

- **From the stores:** links on the website once each listing is approved (Edge and Firefox first; Chrome later).
- **From source (Chrome/Edge):** `npm ci && npm run build`, open `chrome://extensions` or `edge://extensions`, turn on **Developer mode**, click **Load unpacked** and choose `dist/chrome` (or `dist/edge`).
- **From source (Firefox):** open `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on** → pick `dist/tablekit-<version>-firefox.zip`.

## Build and test

```bash
npm ci                 # installs Playwright (tests only)
npm test               # unit tests (numbers, formats, xlsx, zip, licenses)
npm run build          # policy checks + dist/{chrome,edge,firefox} and one .zip per store
npm run lint:firefox   # Mozilla's add-on linter on the Firefox package
npx playwright install chromium
npm run test:e2e       # loads the built extension in Chromium and checks it
node scripts/build-site.mjs   # builds the website into site/dist
```

Manual checks before a release: [docs/manual-tests.md](docs/manual-tests.md).

## Project layout

| Path | What it is |
|---|---|
| `src/` | The extension: `manifest.json`, popup, welcome page, service worker, `_locales/en` and `_locales/es` |
| `src/lib/` | Table extraction, locale-aware number/date parsing, CSV/Markdown/JSON, XLSX and ZIP writers, Gumroad licensing |
| `src/config.js` | Gumroad product ID and link, price label, support email, website URL |
| `tests/` | Unit tests (`node --test`) and the Chromium end-to-end test |
| `scripts/` | Build (per-store manifests in `manifests.mjs`), policy checks, website generator, Chrome Web Store publishing, screenshots |
| `site/` | Website pages (English and Spanish) and `config.json` |
| `store-listing/` | Store texts (Chrome, `edge/`, `firefox/`), privacy answers, screenshots, promo tiles, upload guides |
| `marketing/` | Gumroad cover and thumbnail |
| `.github/workflows/` | CI, Release, Pages, Weekly check, Screenshots |

## Documentation

- [GUMROAD_SETUP.md](GUMROAD_SETUP.md) — create the Pro product and test a purchase
- [store-listing/UPLOAD-EDGE-FIREFOX.md](store-listing/UPLOAD-EDGE-FIREFOX.md) — free launch on Edge and Firefox
- [store-listing/UPLOAD.md](store-listing/UPLOAD.md) — submit to the Chrome Web Store (US$5 one-time fee)
- [MAINTENANCE.md](MAINTENANCE.md) — releases, price changes, automatic publishing, what to do if Chrome or Gumroad change
- [METRICS.md](METRICS.md) — monthly review and the 90-day exit rule
- [ROADMAP.md](ROADMAP.md) — next 10 improvements
- [PLAYBOOK.md](PLAYBOOK.md) — reuse this repository for another niche
- [DECISIONS.md](DECISIONS.md) — every decision and why (Spanish)
- [docs/nicho.md](docs/nicho.md) — niche research (Spanish)

## License

MIT for the code. The Pro license key is a separate purchase on Gumroad; see the [terms](https://bycarlosanton.github.io/tablekit/terms/).
