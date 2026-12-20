# Privacy practices tab (Developer Dashboard → item → Privacy)

## Single purpose (paste)
TableKit exports tables from the web page the user is viewing to the clipboard, CSV, Excel, Markdown or JSON.

## Permission justifications (paste each one)

**activeTab**
Lets TableKit read the tables on the current tab only after the user clicks the extension icon. No access to any other tab or to pages the user has not clicked on.

**scripting**
Used with activeTab to run a read-only function in the clicked tab that collects the text of HTML tables and ARIA grids. The function is bundled in the extension package; no remote code is loaded and the page is never modified.

**storage**
Saves the user's settings (number format, CSV separator) and, for Pro users, the license key and the date it was last verified, so Pro keeps working across sessions.

**Host permission: https://api.gumroad.com/***
Needed only to verify a TableKit Pro license key with Gumroad's license API (POST /v2/licenses/verify) when the user activates Pro and about once a week afterwards. No page content is sent.

## Remote code
"No, I am not using remote code." (All JavaScript is in the package; Manifest V3 CSP `script-src 'self'`.)

## Data usage — what user data do you collect?
Tick only:
- **Authentication information** — the Pro license key, sent to Gumroad only to verify the purchase.

Leave unticked: personally identifiable information, health, financial and payment information, personal communications, location, web history, user activity, website content. (Tables are read and processed locally and are never transmitted.)

## Certifications (tick all three)
- I do not sell or transfer user data to third parties, outside of the approved use cases.
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose.
- I do not use or transfer user data to determine creditworthiness or for lending purposes.

## Privacy policy URL
https://bycarlosanton.github.io/tablekit/privacy/
