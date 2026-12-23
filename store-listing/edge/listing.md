# Microsoft Edge Add-ons — store listing (Partner Center)

Same package as Chrome: `tablekit-<version>-edge.zip`. Name and short description come from the manifest (English and Spanish).

## Store listing — English (add Spanish as a second language)
**Description:** paste the description from `../listing-en.md` (Spanish: `../listing-es.md`). In the last line, the guides link stays the same.

**Extension Store logo (300×300):** `store-listing/edge/logo-300x300.png`
**Small promotional tile (440×280):** `store-listing/promo-small-440x280.png`
**Large promotional tile (1400×560, optional):** `store-listing/promo-marquee-1400x560.png`
**Screenshots (1280×800):** `store-listing/screenshots/` 1 → 5

**Search terms** (short phrases; use all that Partner Center allows):
1. table to excel
2. export table csv
3. html table
4. copy table
5. table to markdown
6. exportar tabla excel
7. web table export

## Properties
- **Category:** Productivity
- **Privacy policy:** Yes, it has one → https://bycarlosanton.github.io/tablekit/privacy/
- **Website:** https://bycarlosanton.github.io/tablekit/
- **Support contact:** the TableKit support Gmail (or the website FAQ until it exists)
- **Mature content:** No

## Availability
- **Visibility:** Public
- **Markets:** all

## Notes for certification (paste)
TableKit reads HTML tables on the active tab only after the user clicks the toolbar icon (activeTab + scripting), and exports them locally. Free features: copy and CSV. Pro features unlock with a Gumroad license key; the only network request is POST https://api.gumroad.com/v2/licenses/verify with the key. To test Pro, use this test license key: {{TEST_LICENSE_KEY_IF_AVAILABLE}}. Test page with tables: https://en.wikipedia.org/wiki/List_of_countries_by_population_(United_Nations)
