# DispatchLens progress

## Current status — live GitHub Pages showcase, 2026-10-26

The agreed local portfolio scope is complete. Full rebuild passed 20 Python tests and all three JavaScript suites. All ten routes were browser-checked on desktop and mobile; navigation, reload/Back, timelines, filter boundaries and downloaded CSV reconciliation were verified. Current screenshots, case study, README, demo and interview materials are delivered. See [release checklist](showcase_checklist.md) and [verification](verification.md). The user subsequently authorised hosting; the public website is https://visheshgupta0404.github.io/DispatchLens/ and the source repository remains private. There is no zero-defect/production-service claim.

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

## Final local release pass — 2026-10-26

- Fixed drill-through history so Back restores the preceding analysis; regression checks cover push/replace semantics and drill options.
- Fixed the keyboard skip link to focus content without changing the route/filter URL. Route changes focus the heading and return to the top.
- Replaced mobile horizontal navigation with a collapsible Browse pages menu that closes after selection. Added summary focus styling and reduced-motion styling.
- Restored median lateness to the overview takeaway and prevented desktop trend clipping. Asset URLs carry content hashes for the release.
- Checked all ten routes at desktop and 390×844 mobile; no duplicate IDs, blank primary views or page overflow in checked default routes. Customer experience also checked at 900×900 with expanded evidence.
- Downloaded queue/order CSVs: first group and all 50 late order IDs match SQL. Filtered product CSV matches March 2018/SP/bed_bath_table: 300 total, 294 eligible, 27 late. Checked pagination, known timeline, empty search/cohort, invalid dates, reset, reload, Back and skip focus. No captured browser warnings/errors in the final flow.
- Full release rebuild passed all checks; no changes to analytical outputs or frozen validation. Repository metadata reconfirmed private; raw data, local databases and environment files remain untracked.
- Delivered current screenshot index, case study, concise README, revised demo/interview guide and completion checklist. Historical screenshots remain as iteration evidence; README points to the release set.

No known blocking issue remains in the agreed local scope. Rehearsal is the owner's next step; hosting remains optional and deferred.

## Final investigation-context refinement — 2026-10-26

Added a readable delivery journey on Delay stages, fixed promise-window late-rate comparison with coverage/Wilson intervals, and expandable severity/timing/action briefs on priority cards. These reuse verified order facts; no external rows or customer identifiers were added. The official Olist page was rechecked and still displayed version 2. Existing payment, geolocation and marketing possibilities were reviewed against operational usefulness and left out.

SQL/UI parity now checks promise bands for all context-reference scopes, including empty and Unknown-category cases, and tests integer boundaries/invalid lead times. The full rebuild passed 20 Python tests and all three JavaScript suites. First queue brief reconciles to SQL: 27 of 50 late orders over seven days, median lateness 9.5 days, pre 3.8/post 29.3 elapsed days. Changed pages, expanded brief, empty cohort and late-order drill-through were browser-checked on desktop/mobile; width375/375 at mobile and no captured warnings/errors. Refreshed affected screenshots and release materials. Overview and frozen validation remain unchanged.

## Clearer monthly chart — 26 October 2026

Renamed the trend to Late deliveries by purchase month, added a dynamic plain-language highest-month takeaway and an amber labelled marker, and rounded the percentage scale to readable steps. Default message: March 2018, about 19 of every 100 eligible orders late (1,328/7,003). Qualification respects the applied minimum. Exact monthly evidence remains expandable. Rendering/routing/SQL-parity checks passed; browser confirmed the annotation and narrow-layout width288/288. Updated overview screenshot and focused trend preview. Also repaired incorrectly encoded static header symbols. Analytical definitions and data remain unchanged.

## Sidebar topic dropdowns — 26 October 2026

Converted Overview, Analysis, Investigation and Methodology into native expandable topic groups. Selecting a page opens its containing group; users can expand or collapse groups with pointer or keyboard. Existing mobile Browse pages menu remains available. Browser checks confirmed Analysis expands, Sellers navigation works and Enter collapses its child links. Routing and rendering suites passed. No data or metric changes.

## Sidebar formatting correction — 26 October 2026

Removed inherited content-details margins from navigation groups, replaced tiny uppercase headings with readable sentence-case labels, tightened child indentation and applied a restrained accessible focus outline. Native named disclosures keep one topic open at a time. Narrow-screen branding stacks cleanly and menu height is bounded with internal scrolling. Browser confirmed only Analysis opens on Sellers, Methodology closes Analysis, and Sellers navigation works. Narrow page/client width314/314 with no page overflow. Routing and visual suites passed; screenshot refreshed.

## Geography rate bars — 26 October 2026

Added an amber state late-rate chart alongside the existing teal late-count chart. Both retain full names, applied filters, minimum eligible volume and late-order drill-through. Rate bars include Wilson intervals and a mix/causality qualification. Default highest rate matches SQL: Alagoas81/358 (22.6%); the action opens81 late orders with stateAL. Browser checked narrow width343/343, state drill-through and Back. Three JavaScript suites passed, including empty rendering. Refreshed Geography screenshot and added geography-rate.png.

## Paired comparison charts — 26 October 2026

Added a shared paired-bar presentation on Sellers, Geography and Products. Seller peers retain the original single-seller/same-destination contract. Destination peers omit the focal state filter; category peers omit the focal category filter and restrict both sides to single-category orders. All other applied filters stay in scope, with focal groups excluded from peers. Counts, 95% intervals, a common percentage scale and limited-sample labels are visible. Geography replaces the redundant standalone rate ranking instead of adding another section. Existing Delay stages, Customer experience and Validation already compare groups directly.

SQL12 checks reproduce Alagoas81/358 versus5849/83338 and bed/bath/table648/8025 versus5265/75014. Rendering tests cover these counts, nonnegative peer populations and a state/category-filtered universe. Three JavaScript suites passed. Browser checked all three paired-chart pages at width343/343 with no page overflow and no captured warnings/errors. Current screenshots refreshed. Data and frozen validation unchanged.

## Vertical group comparisons — 26 October 2026

User clarified vertical side-by-side comparison bars. Converted the shared Sellers/Geography/Products comparisons to SVG grouped columns with zero-based common percentage scales, legend, percentage labels, wrapped group names and sample sizes. Exact counts and intervals remain in an adjacent native disclosure. Small screens scroll within the chart; Geography stacks panels to give the plot full width. No calculation or peer-scope changes. Rendering tests check twelve bars and nonnegative heights for each default comparison. Routing and SQL parity suites passed.

## GitHub Pages deployment authorised — 26 October 2026

The user explicitly requested a live GitHub Pages website, superseding the earlier local-only hosting preference. GitHub settings confirmed Actions-based Pages is available with the repository private. Source set to GitHub Actions. Added a workflow that runs three JavaScript checks and uploads only dist; raw data, database and private documentation are not website artifacts. Live publication remains pending until workflow and browser verification succeed.

## Public deployment verified — 26 October 2026

GitHub Actions run 40276030786 succeeded and published https://visheshgupta0404.github.io/DispatchLens/. Public HTTP checks passed for the root, app JavaScript, metadata, March 2018 data and license. All ten routes loaded with populated content and width1265/1265. Summary shows 5,930/83,696 late; filtered product example 300/294/27 matches. Queue drill-through, reload, timeline and CSV download work; all 50 downloaded order IDs reconcile to SQL. No captured browser warnings/errors. AGENTS.md, docs/source_manifest.json and raw-data paths returned 404 from the site. GitHub metadata reconfirmed repository private. Updated guides and public screenshot. Official action releases updated to Node.js 24 compatible versions and Ubuntu 24.04 pinned to avoid runtime/migration warnings.

Final deployment run40276552547 succeeded with no annotations. Public website remains available, with the latest workflow using compatible official actions. Repository working tree and handoff are updated.
