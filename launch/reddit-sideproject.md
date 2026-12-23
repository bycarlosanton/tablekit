# r/SideProject

**Rules to check before posting** (open https://www.reddit.com/r/SideProject/about/rules — I couldn't open Reddit from here): post format required for showing a project, any flair, and whether pricing can be mentioned.

**Title:**
My side project: a $0/month browser extension that turns web tables into clean Excel files

**Body:**
I set myself a constraint for this one: it had to cost $0 a month to run and keep working without me touching it.

What it is: TableKit, a browser extension for Edge and Firefox (Chrome soon). Click the icon on any page with a table, then copy it or export CSV (free), or Excel/Markdown/JSON (one-time $9 Pro).

How it stays at $0:
- Everything runs in the browser, so there's no server to pay for.
- Licenses are Gumroad license keys, checked once a week from the extension.
- The website is GitHub Pages; tests, releases and a weekly health check run on GitHub Actions.

The interesting technical bit was numbers: Spanish and European sites write 1.234,56, US sites write 1,234.56, and spreadsheets turn the "wrong" one into text. TableKit decides per column which format it is and writes real numbers into the .xlsx.

It's early. I'd appreciate honest feedback on the landing page: does it explain the product in five seconds?

Site: https://bycarlosanton.github.io/tablekit/
Extension: {{STORE_LINKS}}
