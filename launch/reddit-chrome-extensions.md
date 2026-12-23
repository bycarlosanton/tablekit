# r/chrome_extensions

**Rules to check before posting** (open https://www.reddit.com/r/chrome_extensions/about/rules — I couldn't open Reddit from here): whether developers may post their own extension and how often, whether a specific flair is required (for example "Sharing Journey/Experience" or "Self-promotion"), and whether links go in the post or in a comment.

**Title:**
I built a table exporter that keeps numbers as numbers (1,234.56 and 1.234,56) — free copy/CSV, feedback welcome

**Body:**
Hey everyone. I've been working on TableKit, a Manifest V3 extension that lists every table on the current page and lets you copy it or export it.

What I tried to get right:
- Only `activeTab`, `scripting` and `storage`. No host access to sites, no content scripts; it reads the tab only when you click the icon.
- No analytics and no server. The XLSX file is generated in the popup with a small writer I wrote, so there are no dependencies.
- Number detection per column: decimal comma vs. point, currency symbols, percentages, dates, and leading-zero IDs left as text.

Free: copy and CSV with no row limit. Pro (one-time $9 via Gumroad): Excel, Markdown, JSON, column picker, all tables in one workbook.

Link: {{STORE_LINKS}}
Source: https://github.com/bycarlosanton/tablekit

For other extension devs: I went with a Gumroad license key checked weekly with a 14-day offline grace period instead of a backend. Happy to share how that's set up if it's useful, and I'd really like to hear what you'd change in the popup UX.
