# Scheduled maintenance routines (Phase 7)

These run as scheduled Claude tasks while the owner's plan is active. The product works the same if they stop: GitHub Actions (CI, Release, Weekly check, Pages, Dependabot) keep running on their own.

## 1. Weekly maintenance — Mondays, 9:00 a.m. (America/Mexico_City)
Runs after the GitHub "Weekly check" workflow (Mondays 14:17 UTC = 8:17 a.m. Guadalajara).
1. Read open issues in `bycarlosanton/tablekit`, including any `weekly-check` issue.
2. Read Gmail threads from the last 7 days **with the label `TableKit` only** (the support Gmail forwards there). Nothing else in the inbox.
3. Classify each item: bug, feature request, question, spam.
4. Simple bugs (reproducible, small fix): create a branch `fix/<short-name>`, fix it, add a test that fails before the fix, push and open a pull request. Never merge, never tag a release.
5. Emails: write reply drafts in Gmail (in the sender's language, English or Spanish). Never send.
6. Post a 5-line summary: new issues, emails, PRs opened, weekly-check status, anything that needs the owner.

## 2. Monthly review — first Monday of the month, 9:30 a.m.
1. Read the public Chrome Web Store listing (users, rating, recent reviews) and the open/closed issues of the month.
2. If the owner pasted Dashboard or Gumroad numbers in the chat, fill the METRICS.md log table (via a pull request).
3. Propose **one** prioritized improvement (from reviews, support emails, ROADMAP.md), with why and effort.
4. At 90 days after publication, apply the exit rule in METRICS.md and say so plainly.
