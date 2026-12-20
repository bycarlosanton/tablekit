# PLAYBOOK — repeat this process with another niche

This repository is a template: Manifest V3 extension + Gumroad license + bilingual static site + GitHub Actions at $0/month. Reuse it like this.

## 0. Ground rules (unchanged)
Max $5 total (the Chrome Web Store fee, already paid). No backend, no paid APIs, no AI calls. Only public information. Banned niches: finance, investing, health, legal, gambling, crypto, adult, social-media automation. Nothing is published or sent in the owner's name without showing the exact text first.

## 1. Pick the niche (2 days)
- List 10 candidates: repetitive browser tasks solvable 100% client-side.
- Evidence: users of competitors (Chrome Web Store listing), recent negative reviews (Firefox Add-ons shows dated reviews), last update date (>12 months = abandoned), price of their paid tier.
- Score 1–5 on demand, gap, client-side feasibility, permissions (fewer is better), rejection risk, willingness to pay, works in English and Spanish. Pick the highest total; write `docs/nicho.md` with the top 3 and quotes.

## 2. Create the new repository
1. On GitHub: **Use this template** (or create an empty repo and copy this one without `.git`).
2. Keep: `src/lib/license.js`, `src/lib/zip.js`, `src/lib/i18n.js`, `src/background.js`, `scripts/*`, `.github/*`, `site/` generator, docs structure.
3. Replace: `src/lib/extract.js`, `numbers.js`, `formats.js`, `xlsx.js`, `transform.js`, `popup.*`, `welcome.*`, `_locales/*/messages.json`, icons, site pages, store listing, tests.
4. Update `scripts/check.mjs` allowed permissions only if the new idea truly needs more, and justify each in `store-listing/privacy-practices.md`.
5. New Gumroad product with its own license block; put its ID in `src/config.js`.

## 3. Build (4 days)
Free tier genuinely useful; Pro = what heavy users need (batch, advanced export, templates, no limits). Unit tests for core logic and licensing, e2e in Chromium via CI, manual test list in `docs/manual-tests.md`.

## 4. Website (2 days)
Home + Free vs Pro + FAQ + privacy/terms/refunds in both languages, 3–5 original guides about the problem (each one genuinely different), sitemap/robots/hreflang via `scripts/build-site.mjs`.

## 5. Store listing (2 days)
Copy `store-listing/` and rewrite. Run the Screenshots workflow after adapting `scripts/screens/`.

## 6. Automation
Workflows already exist: CI, Release (tag `vX.Y.Z`), Weekly check, Screenshots, Pages, Dependabot. Update URLs in `site/config.json`.

## 7. Launch
One honest, different post per community, after reading each community's rules. Owner publishes.

## 8. Measure and decide
Monthly review with METRICS.md. Exit rule: under 500 installs and $0 sales at 90 days → next niche.
