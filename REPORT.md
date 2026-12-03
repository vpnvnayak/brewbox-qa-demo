# Release risk report: BrewBox coupon check

**This is a demo on a fictional shop, not paid or client work.** Every number below comes from the demo app in this repository.

## Verdict
**Do not ship the build with `BREWBOX_BUG=coupon-on-shipping`.** The release check fails on it, as intended.

## What broke
The coupon SAVE10 should take 10% off the subtotal only. In the broken build it also discounts shipping.

| Order: 2 x House Blend 1kg | Expected | Broken build |
|---|---|---|
| Subtotal | $48.00 | $48.00 |
| Shipping | $5.00 | $5.00 |
| Discount | -$4.80 | **-$5.30** |
| Total | $48.20 | $47.70 (calculated from the code) |

The first failing assertion was the discount line: expected `-$4.80`, received `-$5.30`.

## Why it matters
Every coupon order is under-charged by 10% of the shipping fee. That is a small leak per order, so it is easy to miss by hand and it adds up with volume and with larger shipping fees. A manual click-through that only checks "the coupon applies" would pass.

## What the check covers
- Coupon applies to subtotal only, shipping untouched (fails on the broken build).
- No coupon: total equals subtotal plus shipping.
- Invalid coupon: no discount.

Results: healthy build 3 of 3 pass. Broken build 1 failed, 2 passed. Failure evidence (screenshot and trace) is attached by Playwright and uploaded as a CI artifact.

## What this check does not cover
Real payments, tax, multiple coupons, stock limits, accessibility, and performance. It is one critical journey, not a full regression suite.

## Run it
```
npm install
npx playwright install chromium
npm test            # healthy build, passes
npm run test:buggy  # seeded defect, fails
```
CI (`.github/workflows/ci.yml`) runs both builds. It stays green only if the healthy build passes and the broken build is caught.
