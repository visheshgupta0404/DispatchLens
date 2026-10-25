# DispatchLens progress

## 2026-10-25 — analytical workflow implemented and verified locally

- [x] Official version-2 source acquisition, attribution, license and SHA-256 manifest
- [x] Source audit: keys, joins, missingness, chronology, review ambiguity and date coverage
- [x] SQL order-grain facts with independent metric eligibility and integer-cent reconciliation
- [x] Findings and transparent segment/peer rules
- [x] Frozen retrospective validation and 30/60/90-day maturity sensitivity
- [x] Insight-led summary and ten focused routes, category/outcome filters, evidence timelines and CSV exports
- [x] Twenty Python checks, expanded JavaScript/SQL parity and route/loading regressions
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

## Refinement milestone completed locally

- Main insights lead the summary; each focused analytical route has contextual signals and evidence links.
- Added products/freight and customer-experience views; split seller, geography, quality and fixed validation into focused routes.
- Added source freight, complete positive product weights, promise/approval timing and selected-review timing. Official source metadata still reports version 2; additional source decisions are in data_opportunities.md.
- Blank categories now become Unknown. Late-only evidence wiring is verified. Applied filters are immutable during loading; route links preserve filters/search/outcome; stale responses and schema/retry behavior have regression checks. Generated JSON uses atomic replacement.
- A full rebuild passed 20 Python checks and both JavaScript suites. Frozen validation JSON remains unchanged.
- Browser checks passed for route navigation, category CSV/SQL reconciliation, late-only drill-through and reload, enriched order context, empty cohorts, reset and 390px responsive summary/products without page overflow. No captured browser errors in the final checked flow.
- Important interpretation: 4,165/5,793 selected reviews on late orders predate delivery. Show unrestricted and timing-restricted comparisons together; neither is causal.

Hosting remains deliberately deferred. The private repository receives verified milestones; no raw source CSVs or local database are tracked.

## Readable geographic labels

Replaced state-code display with full Brazilian state names in filters, summaries, segment tables and order evidence. The filter label is Customer state (delivery destination). Internal state keys and metric definitions stay unchanged; CSV evidence includes readable name columns alongside source keys. Added mapping coverage checks and a defensible dataset-choice answer to the interview guide.

## Indian dataset review — 2026-10-25

Searched for Indian alternatives and inspected six version-pinned Kaggle downloads, recording headers, actual CSV row counts and hashes in india_dataset_review_manifest.json. Delhivery is the strongest Indian logistics lead found, but its cumulative actual/OSRM timings are not customer promised-versus-actual delivery. It requires a trip-grain/provenance audit and a different metric contract. Several tempting alternatives are explicitly synthetic or lack verified provenance/required fields. See india_dataset_review.md for evidence and limits. The application dataset and frozen validation remain unchanged; no migration or hosting was performed.

The standalone research verification command (python scripts/review_indian_datasets.py) passed for all pinned CSVs and Delhivery profile values. It does not alter the production database or app exports.

## Chart-led reading milestone

The user requested an easier, more visual reading experience. Primary views now use a monthly line chart, severity breakdown, stage/state/category/review/validation bars, priority cards and dated order cards. Exact tables and source identifiers remain in expandable evidence. Filters are collapsed by default, applied scope stays visible, months have readable labels and seller references replace long hashes in primary views. These references are explicitly display aliases, not invented business names.

All three JavaScript suites passed: SQL analytical parity, routing/loading regressions and a new visual-rendering suite. The latter checks all primary routes, empty/zero data, invalid widths, duplicate IDs, alias uniqueness and correctly scoped geographic actions. Browser checks covered desktop summary, mobile Summary/Products with no page overflow, queue-to-late-order cards/timeline and both CSV exports. The first queue group and its 50 exported late orders reconcile. Data, metric definitions and frozen validation were not changed. Hosting remains deferred.

## 2026-10-26 — clearer page separation

Grouped the ten existing routes into Overview, Analysis, Investigation and Methodology. Shortened the overview by removing its destination comparison and duplicate full-summary disclosure; focused page cards now explain where to continue. The geography, amount and definition evidence remains on its respective focused routes. Versioned changed CSS/visual assets to avoid stale browser presentation. All three JavaScript suites passed; browser checks confirmed the new directory, a working Geography route retaining cohort parameters, and return to Summary. Hosting remains deferred.

## 2026-10-26 — showcase layout refinement

Replaced the crowded horizontal navigation with a fixed desktop sidebar and sticky light header. Simplified typography, borders, accents and spacing. Removed duplicate overview KPI cards and the large workspace directory; the three evidence-backed takeaways and trend/severity charts remain, with exclusions disclosed beneath. Added a skip-to-analysis link. Mobile navigation scrolls independently. All three JavaScript suites passed; browser checks covered Summary and Sellers navigation, default counts, desktop layout and 390px Summary/Sellers with document width equal to viewport width (375px content). Saved showcase-overview.png. No analytical definitions or data changed; hosting remains deferred.
