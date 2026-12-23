# MAINTENANCE

Everything here works without any paid service. Commands assume Node 22.

## Release a new version
1. Make the change on `main` (or merge a pull request). CI must be green.
2. Bump `"version"` in `src/manifest.json` (and `package.json` to match), for example `1.0.1`.
3. Add a line to the GitHub Release notes if you want; `--generate-notes` writes them from commits.
4. Tag and push:
   ```bash
   git tag v1.0.1 && git push origin v1.0.1
   ```
5. The **Release** workflow tests, builds, lints the Firefox package, loads the extension in Chromium and creates a GitHub Release with three zips: `-chrome`, `-edge` and `-firefox`.
6. **Edge:** Partner Center → TableKit → **Packages → Replace** with the `-edge.zip`, then **Publish**.
7. **Firefox:** Developer Hub → TableKit → **Upload New Version** with the `-firefox.zip`, then **Submit Version**.
8. **Chrome (once listed):** if the Chrome Web Store secrets exist, the workflow uploads and submits the `-chrome.zip` itself; otherwise upload it in the Developer Dashboard (**Package → Upload new package**, then **Submit for review**).

Every store rejects a version number that isn't higher than the published one. Never change the Firefox add-on ID (`tablekit@bycarlosanton.github.io` in `scripts/manifests.mjs`): Firefox would treat it as a different add-on and users would stop getting updates.

## Automatic publishing (optional)
The release workflow uses the Chrome Web Store API v2. One-time setup, all free:
1. https://console.cloud.google.com → create a project (e.g. `tablekit-publish`).
2. **APIs & Services → Library** → enable **Chrome Web Store API**.
3. **OAuth consent screen**: User type **External**, app name `TableKit publisher`, your support email. Add yourself as a test user. Then click **Publish app** so the status is **In production** (in "Testing", refresh tokens expire after 7 days).
4. **Credentials → Create credentials → OAuth client ID → Desktop app**. Copy the **Client ID** and **Client secret**.
5. Open https://developers.google.com/oauthplayground, click the gear icon, tick **Use your own OAuth credentials** and paste the client ID and secret. In "Step 1" type the scope `https://www.googleapis.com/auth/chromewebstore`, authorize with the Google account that owns the extension, then **Exchange authorization code for tokens** and copy the **Refresh token**.
6. In GitHub: **Settings → Secrets and variables → Actions → New repository secret**, add:
   - `CWS_CLIENT_ID`, `CWS_CLIENT_SECRET`, `CWS_REFRESH_TOKEN`
   - `CWS_PUBLISHER_ID` (Developer Dashboard → Account → Publisher settings)
   - `CWS_EXTENSION_ID` (the 32-letter item ID in the Dashboard)

Never commit these values. If publishing fails with "invalid_grant", the refresh token was revoked or expired: repeat step 5 and update `CWS_REFRESH_TOKEN`.

## Change the price or the Gumroad product
- **Price:** change it in Gumroad, then update `PRICE_LABEL` in `src/config.js` and `"price"` in `site/config.json`, release a new version and rebuild the site. Existing buyers keep their licenses.
- **Gumroad product:** `GUMROAD_PRODUCT_ID` and `GUMROAD_PRODUCT_URL` in `src/config.js`, `gumroadUrl` in `site/config.json`. Licenses only work for the product ID in the build, so never swap the product while people hold licenses for the old one; if you must, accept both IDs in `src/lib/license.js`.
- **Support email:** `SUPPORT_EMAIL` in `src/config.js` and `supportEmail` in `site/config.json`.

## Test a license end to end
Buy with a 100% discount code (GUMROAD_SETUP.md §7), then add the key as the repository secret `TEST_LICENSE_KEY`. Every CI run activates it in Chromium against Gumroad. After refunding the test sale, set the repository variable `TEST_LICENSE_EXPECT` to `refunded` to check that refunds turn Pro off; delete the secret when done.

## The website
- Pages live in `site/pages/` (one file per page and language, with a JSON header). Build locally with `node scripts/build-site.mjs` and open `site/dist/index.html`.
- The **Pages** workflow builds and deploys on every push to `main` that touches `site/`.
- New page: copy an existing one, change the header (`title`, `description`, `path`, `lang`, `alt` = the other language's path) and write it in both languages. The sitemap and hreflang tags update by themselves.
- Screenshots: run the **Screenshots** workflow (Actions tab → Run workflow). It pushes PNGs to the `screenshots` branch; copy them to `site/assets/` and `store-listing/screenshots/`.

## If Chrome changes something
- **Manifest or API deprecations:** Chrome announces them on the [Chromium Extensions blog](https://developer.chrome.com/blog) months ahead. The weekly check loads the extension in the newest Chromium Playwright ships; when it fails, the issue says which step broke.
- **New store policy or a warning email:** read the policy named in the email, fix it, release a new version. The policy checks live in `scripts/check.mjs`; add a rule there so it can't come back.
- **A site's tables stop being detected:** add a fixture to `tests/fixtures/tables.html` that reproduces it, fix `src/lib/extract.js`, and the e2e test keeps it fixed.

## If Gumroad changes something
- **API down:** Pro keeps working for 14 days after the last successful weekly check, then pauses until Gumroad is back. Nothing to do unless it lasts longer.
- **Endpoint or fields change:** update `VERIFY_URL` and `evaluateVerifyResponse()` in `src/lib/license.js` and its tests in `tests/license.test.js`.
- **Leaving Gumroad:** Lemon Squeezy, Paddle and Payhip have similar license-key APIs. Replace `verifyWithGumroad()` and keep the same rules (refunds off, 7+14 days).

## Dependencies
The extension itself has none. Dependabot proposes updates for Playwright (tests only) and GitHub Actions every week; if CI is green on its pull request, it's safe to merge.

## Weekly check
The **Weekly check** workflow runs every Monday at 14:17 UTC. If anything fails, it opens an issue labelled `weekly-check` (or comments on the open one). Close the issue when fixed.
