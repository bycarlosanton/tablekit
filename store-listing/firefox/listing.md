# Firefox Add-ons (addons.mozilla.org) — listing

Package: `tablekit-<version>-firefox.zip` (Manifest V3, background scripts, add-on ID `tablekit@bycarlosanton.github.io`, Firefox 140+). It passes Mozilla's `web-ext lint` with 0 errors and 0 warnings.

## Upload questions
- **Where to distribute:** On this site (listed).
- **Compatible platforms:** Firefox (desktop). Leave Android unticked for now; the popup is not tested on phones.
- **Do you need to submit source code?** No. The package is plain, unminified JavaScript written by hand, with no build step that changes the code.

## Describe add-on
**Name:** TableKit – Export Tables to Excel, CSV & Markdown

**Add-on URL (slug):** tablekit

**Summary (≤250 characters, 203):**
Copy any table on a web page or export it to CSV, free and with no row limit. Pro (one-time payment) adds Excel files with real numbers and dates, Markdown, JSON and a column picker. Nothing is uploaded.

**Description:** paste `../listing-en.md` → Description. For the Spanish listing (Tools → Manage localizations or the language menu), paste `../listing-es.md` and this summary:

Copia cualquier tabla de una página web o expórtala a CSV, gratis y sin límite de filas. Pro (pago único) agrega Excel con números y fechas reales, Markdown, JSON y selector de columnas. Nada se sube.

**Categories (up to 2):** Web Development · Other
**Tags:** productivity, excel, csv, table, export
**Support email:** the TableKit support Gmail
**Support website:** https://bycarlosanton.github.io/tablekit/#faq
**License:** MIT License
**Privacy policy:** tick "This add-on has a privacy policy" and paste the text of https://bycarlosanton.github.io/tablekit/privacy/ (AMO asks for the text, not only a link).
**This add-on requires payment, non-free services or software, or additional hardware:** tick it (Pro is paid; the free features work without paying).

**Images:** icon comes from the package. Screenshots: `store-listing/screenshots/` 1 → 5 (AMO accepts 1280×800).

## Notes to reviewer (paste)
TableKit reads tables from the active tab only when the user clicks the toolbar button (activeTab + scripting) and converts them locally to CSV/XLSX/Markdown/JSON. No remote code, no analytics. The only network request is POST https://api.gumroad.com/v2/licenses/verify to check a Pro license key; it is declared as optional data collection (authenticationInfo) and requested with permissions.request() when the user clicks Activate. Test license key for Pro: {{TEST_LICENSE_KEY_IF_AVAILABLE}}. Test page: https://en.wikipedia.org/wiki/List_of_countries_by_population_(United_Nations)
