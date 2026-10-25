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
- [ ] Hosted deployment verification — deferred at user request; local delivery accepted for now

Default January 2017–June 2018 analysis: 83,696 eligible completed orders, 5,930 late (7.09%), median lateness seven calendar days. Findings are descriptive associations. Fixed seller-level priorities covered 12.6% of later single-seller late orders versus 9.7% for prior-volume selection; all ten priorities met later n>=50 support.

Repository visibility was verified private through GitHub. First acquisition/model milestone pushed to codex/olist-implementation. No raw CSVs or local database are tracked. Hosting status will be recorded only after an actual successful deployment and browser check.

## Hosting access required

Vercel's connected account lists existing projects but rejected project creation under team_LnSUmoPsabCfOnOVqJM8jwhs with HTTP 403: missing target-team authorization. A team-consent link was supplied to the user. Two local CLI fallback attempts failed during npm setup with a cache-lock error before authentication could be checked. No deployment URL or hosted verification is claimed. The local app remains usable and all completed milestones are on private main.

## User decision: keep local

The user selected “Keep the app local for now” after the Vercel access request. Hosting is deliberately deferred; no further deployment or team-access attempts are authorised by this continuation. All implemented local workflows remain available through the documented run command.
