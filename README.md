# TableKit

Chrome extension (Manifest V3) that copies any web table or exports it to CSV for free, and to Excel, Markdown and JSON with a one-time Pro license sold on Gumroad. Everything runs in the browser; the only network request is the Gumroad license check.

```bash
npm ci
npm test          # unit tests
npm run build     # policy checks + dist/extension and dist/tablekit-<version>.zip
npm run test:e2e  # loads the built extension in Chromium (needs: npx playwright install chromium)
```

Load `dist/extension` in `chrome://extensions` with Developer mode → **Load unpacked**. Manual checks: [docs/manual-tests.md](docs/manual-tests.md). Decisions: [DECISIONS.md](DECISIONS.md).

Full documentation (installation, releases, maintenance) is completed in the final phase.
