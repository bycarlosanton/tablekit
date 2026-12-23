# r/webdev — Showoff Saturday

**Rules to check before posting** (open https://www.reddit.com/r/webdev/about/rules — I couldn't open Reddit from here): self-promotion is generally limited to the Saturday "Showoff Saturday" posts; confirm the day, the required flair and whether commercial projects are allowed.

**Post only on a Saturday.**

**Title:**
[Showoff Saturday] Exporting HTML tables to .xlsx in the browser with zero dependencies

**Body:**
I wrote a browser extension (Edge, Firefox, Chrome) that reads `<table>` elements (and ARIA `role="grid"` divs) and exports them, and the most fun part was writing the .xlsx without a library.

Some notes in case they help someone:
- An .xlsx is a ZIP of XML files. You need `[Content_Types].xml`, `_rels/.rels`, `xl/workbook.xml`, its rels, `xl/styles.xml` and one `xl/worksheets/sheetN.xml` per sheet. Using inline strings (`t="inlineStr"`) avoids the shared strings table.
- A STORE-only ZIP (no compression) is just headers + CRC-32 + data; about 100 lines of JS.
- Dates are Excel serials (days since 1899-12-30) with a date number format; percentages are 0.125 with format 10.
- `rowspan`/`colspan` need a 2D grid fill or every column after a merged cell shifts.
- Freeze the header with a `pane ySplit="1"` and add `autoFilter`, and the file feels native.

The extension is TableKit (copy/CSV free, Excel/Markdown/JSON paid). Code is MIT: https://github.com/bycarlosanton/tablekit — the XLSX writer is `src/lib/xlsx.js`.

Feedback on the code very welcome.
