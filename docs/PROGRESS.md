# DispatchLens progress

## 2026-10-25 — analytical workflow implemented and verified locally

- [x] Official version-2 source acquisition, attribution, license and SHA-256 manifest
- [x] Source audit: keys, joins, missingness, chronology, review ambiguity and date coverage
- [x] SQL order-grain facts with independent metric eligibility and integer-cent reconciliation
- [x] Findings and transparent segment/peer rules
- [x] Frozen retrospective validation and 30/60/90-day maturity sensitivity
- [x] Five-screen light interface, month/state/seller filters, order search, timeline and CSV exports
- [x] Fifteen Python tests plus JavaScript/SQL filter parity and seller-peer regression checks
- [x] Clean one-command local rebuild completed successfully
- [x] Browser checks: default/filtered metrics, queue export/drill-through, order search/timeline, evidence export and empty search
- [x] Findings, definitions, data dictionary, walkthrough and interview guide
- [x] Responsive 390px layout and pagination verified
- [ ] Hosted deployment verification

Default January 2017–June 2018 analysis: 83,696 eligible completed orders, 5,930 late (7.09%), median lateness seven calendar days. Findings are descriptive associations. Fixed seller-level priorities covered 12.6% of later single-seller late orders versus 9.7% for prior-volume selection; all ten priorities met later n>=50 support.

Repository visibility was verified private through GitHub. First acquisition/model milestone pushed to codex/olist-implementation. No raw CSVs or local database are tracked. Hosting status will be recorded only after an actual successful deployment and browser check.
