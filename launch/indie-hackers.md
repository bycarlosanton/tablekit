# Indie Hackers

**Rules to check before posting:** post in the relevant group (for example "Show IH" or a product launch group if available) and follow its posting guidelines shown on the group page; Indie Hackers favours posts that share lessons, not plain ads.

**Title:**
Launching a freemium Chrome extension with $5 total spend: what I set up and what I'm measuring

**Body:**
I'm launching TableKit, a Chrome extension that exports web tables to Excel, CSV and Markdown. The whole thing cost $5 (the Chrome Web Store developer fee) and costs $0 a month to run.

The setup:
- Free tier that's genuinely useful (copy + CSV, no limits) and a one-time $9 Pro.
- Gumroad license keys verified from the extension weekly; refunds turn Pro off; 14 days offline grace.
- Website on GitHub Pages in English and Spanish with three practical guides.
- GitHub Actions: tests and a real browser test on every change, tagged releases, a weekly health check that opens an issue if the site or the license API stops responding.

What I'm measuring each month: installs, weekly users, uninstalls, rating, free→Pro conversion (target 1–5%) and refunds. My exit rule: under 500 installs and $0 sales after 90 days, I move to another niche and reuse the repository as a template.

Why tables? The market leader charges a yearly subscription and its reviews complain about exactly that, and nobody handles European number formats well. We'll see if that's enough.

If you've sold a Chrome extension, I'd love to know what moved your conversion most.

{{CWS_URL}} · https://bycarlosanton.github.io/tablekit/
