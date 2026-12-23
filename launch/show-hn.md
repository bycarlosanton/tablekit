# Show HN

**Rules checked** ([Show HN guidelines](https://news.ycombinator.com/showhn.html)): it must be something people can try, ideally without signups (the free version needs no account: OK); title starts with "Show HN"; don't ask anyone to upvote or comment; be around to answer.

**URL to submit:** {{STORE_LINKS}} (or the website, https://bycarlosanton.github.io/tablekit/, if the listing is still in review — the website lets people install from source)

**Title (≤ 80 chars):**
Show HN: TableKit – export web tables to Excel with numbers that stay numbers

**Text (first comment, posted right after submitting):**
Hi HN, I built TableKit, a browser extension (Edge and Firefox now, Chrome soon) that copies or exports any HTML table on the page you're viewing.

The part I spent the most time on is number parsing. Pasting a web table into a spreadsheet often turns "1.234,56", "$1,234.50" or "12,5 %" into text, and "1.234" can be silently read as 1.234 instead of 1234. TableKit looks at each column as a whole, decides whether it uses a decimal comma or point (values like "0,125" or "1,234.5" settle it; a column of only "1,234"-style values is treated as thousands), strips currency symbols, and writes real numbers, percentages and dates into the .xlsx. Columns with leading zeros (ZIP codes, IDs) stay as text.

Some details that might interest people here:
- No dependencies and no server. The XLSX and ZIP writers are ~300 lines of plain JS; everything runs in the popup.
- Permissions are activeTab + scripting + storage. It only reads the tab when you click the icon.
- Merged cells (rowspan/colspan) are expanded into a full grid so rows line up.
- The only network call is a Gumroad license check for the paid tier.

Copy and CSV are free with no row limit. Excel, Markdown, JSON and the column picker are a one-time $9 Pro. Source is MIT on GitHub: https://github.com/bycarlosanton/tablekit

I'd love to hear about tables where it gets the numbers wrong — those are the cases I want in the test suite.
