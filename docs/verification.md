# Verification record — 2026-10-25

## Automated evidence

A clean `python scripts/rebuild.py` completed successfully: source hashes verified, database regenerated, audit and web data exported, 15 Python tests passed and JavaScript parity checks passed. No third-party Python packages are required. Node syntax validation passed.

Fixtures verify same-promise-day and next-day delivery, missing handoff, reversed delivery and handoff chronology, multi-item integer-cent totals, multi-seller ambiguity, deterministic latest-review selection, and frozen outcome visibility. Full-data checks reconcile order counts and merchandise cents across joins, unique exports, omitted private fields and peer exclusion.

Actual JavaScript aggregation functions match three SQL reference filters. Seller-filter regression verifies peers remain external to the focal seller. Quantile behavior is checked against the defined interpolation rule.

## Browser evidence

Tested the running app at http://127.0.0.1:8765:

- Default overview: 86,288 orders, 83,696 eligible, 5,930 late; seven-day median lateness.
- February–March 2018 / SP: 5,740 orders, 5,603 eligible, 473 late; matches SQL.
- Queue: first qualifying filtered segment has 17 late / 99 eligible, 456 late / 5,444 peers.
- Queue CSV downloaded: 11 segments, first-row values reconciled with SQL.
- Inspect orders retains seller/destination/cohort filters.
- Search `172fec73f3614b511c8ae819916ae54a`: one order; promise 16 March 2018, delivered 22 March 2018, six calendar days late. Timeline shows source dates and independent durations.
- Order CSV downloaded: one matching row; ID, late days, timestamps, seller and merchandise cents reconcile with SQL.
- Pagination Next advances to page 2; delay investigation displays late/on-time median and 90th-percentile durations with separate valid/excluded counts.
- Unknown order search: zero records, disabled pagination and zero pages.
- Quality screen displays review denominators, chronology exceptions and fixed validation independently of current filters.
- Mobile viewport 390×844: one-column cards; measured document width equals client width (375 CSS pixels after scrollbar), no horizontal page overflow. Tables have their own scrolling containers. Viewport override reset.
- No captured browser JavaScript errors during the tested flow.

Screenshots: screenshots/overview.jpg, screenshots/order-evidence.jpg, screenshots/mobile.jpg. Screenshots show actual data, not mockups.

## Practical limits

Browser checks are recorded manual agent interactions, not a committed automated browser runner. Screen-reader and device-lab testing were not performed. The 28.8 MB derived JSON distribution is month-chunked but broad date selections still load most of it. Wilson intervals do not adjust for selection or within-seller dependence. Hosted verification is recorded separately after deployment.

## Deployment attempt

Private repository main contains the verified implementation. Vercel project creation returned 403 because the connection lacks a grant for the target team. Local CLI fallback could not initialise (npm lock error). User action is needed through the supplied Vercel consent link. No project or public deployment was created by the failed request; hosted verification remains pending.
