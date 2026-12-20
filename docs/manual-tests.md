# Manual test list

Run before every release. Load `dist/extension` with **chrome://extensions → Developer mode → Load unpacked**.

## Install
- [ ] The extension loads with no red "Errors" button on chrome://extensions.
- [ ] The welcome page opens once after install, in the browser's language (English or Spanish).
- [ ] The toolbar icon shows the TableKit grid icon.

## Free features
- [ ] On a Wikipedia article with tables (e.g. a list of countries by population), the popup lists the tables with names and sizes.
- [ ] Copy → paste into Google Sheets: columns land in separate cells, accents (á, ñ) intact.
- [ ] CSV → opens in Excel with accents intact. With Spanish settings, the separator is `;`.
- [ ] A table with merged cells (rowspan/colspan) exports as a full grid.
- [ ] "Header row" toggle changes the preview.
- [ ] On chrome://extensions and on chromewebstore.google.com the popup shows the "can't read this page" message, not an error.
- [ ] On a page with no tables the popup shows the "no tables found" tip.

## Pro lock
- [ ] Excel, Markdown, JSON, Columns, "All tables → Excel" and web-app grids show a lock and open the Pro panel.
- [ ] "Buy Pro" opens the Gumroad product page (or says sales open soon while the product ID is the placeholder).

## License (needs the real Gumroad product ID in src/config.js)
- [ ] A wrong key shows "That key doesn't match…".
- [ ] The test purchase key (100% discount code) unlocks Pro: locks disappear, PRO badge shows.
- [ ] After "Remove license from this browser", Pro is locked again.
- [ ] Refund the test purchase in Gumroad, set `lastVerifiedAt` 8 days back (DevTools → Application → Storage), reopen the popup: Pro turns off with the refund message.
- [ ] Offline (DevTools → Network → Offline on the service worker) after 8 days: Pro stays on with the grace message.

## Pro features
- [ ] Excel: numbers, percentages, money and dates are real values (right-aligned, sum works). "1.234,56" and "1,234.56" both convert. IDs like "00123" stay as text.
- [ ] All tables → Excel: one sheet per table, sheet names from captions/headings.
- [ ] Markdown and JSON open correctly.
- [ ] Columns: untick, rename and reorder change the preview and the export.
- [ ] A web-app grid (role="grid") is listed and exports.

## Look and accessibility
- [ ] Light and dark mode are readable.
- [ ] Every control is reachable with Tab and shows a visible focus ring.
