# TableKit

**Export any web table to Excel, CSV or Markdown.** A Chrome extension (Manifest V3): copy and CSV are free with no row limit; a one-time **Pro** license sold on Gumroad adds Excel files with real numbers and dates, Markdown, JSON, a column picker, all tables in one workbook and web-app grids.

Everything runs in the browser. The extension has no server, no analytics and no dependencies; its only network request is the Gumroad license check.

- Website: https://bycarlosanton.github.io/tablekit/ (English) · https://bycarlosanton.github.io/tablekit/es/ (Español)
- Privacy policy: https://bycarlosanton.github.io/tablekit/privacy/

## Install

- **From the Chrome Web Store:** link on the website once the listing is approved.
- **From source:** `npm ci && npm run build`, then open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and choose `dist/extension`.

## Build and test

```bash
npm ci                 # installs Playwright (tests only)
npm test               # unit tests (numbers, formats, xlsx, zip, licenses)
npm run build          # policy checks + dist/extension + dist/tablekit-<version>.zip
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
| `scripts/` | Build, policy checks, website generator, Chrome Web Store publishing, screenshots |
| `site/` | Website pages (English and Spanish) and `config.json` |
| `store-listing/` | Chrome Web Store texts, privacy answers, screenshots, promo tiles, upload guide |
| `marketing/` | Gumroad cover and thumbnail |
| `.github/workflows/` | CI, Release, Pages, Weekly check, Screenshots |

## Documentation

- [GUMROAD_SETUP.md](GUMROAD_SETUP.md) — create the Pro product and test a purchase
- [store-listing/UPLOAD.md](store-listing/UPLOAD.md) — submit to the Chrome Web Store
- [MAINTENANCE.md](MAINTENANCE.md) — releases, price changes, automatic publishing, what to do if Chrome or Gumroad change
- [METRICS.md](METRICS.md) — monthly review and the 90-day exit rule
- [ROADMAP.md](ROADMAP.md) — next 10 improvements
- [PLAYBOOK.md](PLAYBOOK.md) — reuse this repository for another niche
- [DECISIONS.md](DECISIONS.md) — every decision and why (Spanish)
- [docs/nicho.md](docs/nicho.md) — niche research (Spanish)

## License

MIT for the code. The Pro license key is a separate purchase on Gumroad; see the [terms](https://bycarlosanton.github.io/tablekit/terms/).
