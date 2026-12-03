# BrewBox QA demo

A small portfolio sample: one Playwright (TypeScript) check on a critical user journey, wired into GitHub Actions.

**This is a demo on a fictional app. It is not paid work, and it contains no employer code or data.**

- `server.js` and `public/`: the fictional shop. Set `BREWBOX_BUG=coupon-on-shipping` to ship a deliberate coupon defect.
- `tests/checkout.spec.ts`: the Playwright checks.
- `.github/workflows/ci.yml`: runs the healthy build (must pass) and the seeded-bug build (must be caught).
- `REPORT.md`: a one-page release-risk summary of what the check found.
