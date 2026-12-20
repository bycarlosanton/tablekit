# ROADMAP — 10 improvements, highest value first

Each item is client-side only and keeps the permissions as they are unless noted.

1. **Copy as Excel-ready HTML (Pro):** put rich HTML on the clipboard so a paste into Excel keeps numbers typed, not only the .xlsx download. Fast win for people who paste rather than download.
2. **Pick a table by clicking it on the page:** highlight tables on hover and choose one directly, for pages with many tables. Uses the same `activeTab` permission.
3. **Scroll capture for virtualized grids (Pro):** collect rows while the user scrolls a long data grid, then export all of them. Most requested gap in competitor reviews.
4. **Month names in dates:** parse "18 dic 2026", "Dec 18, 2026" in English and Spanish so more date columns convert.
5. **Saved export presets (Pro):** remember column choices and renames per website, so recurring reports export in one click.
6. **Google Sheets-friendly copy:** detect when the user pastes into Sheets with a comma-decimal locale and offer the right separator automatically.
7. **Portuguese and French interface:** two more large markets with comma decimals; only `_locales/` and the website.
8. **Keyboard shortcut:** `commands` entry to open TableKit with Alt+Shift+T (no extra permission warning).
9. **Number format per column override (Pro):** let the user force "text" or "number" for a column when auto-detection guesses wrong.
10. **Export history (Pro):** keep the last 10 exports in local storage to re-download without revisiting the page.

Use the monthly review (METRICS.md) to re-rank: reviews and support emails beat this order.
