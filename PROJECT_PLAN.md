# DispatchLens — Delivery Delay Investigator

Status: agreed local portfolio scope completed and release-checked on 2026-10-26. Source audit, SQL model, findings, fixed validation, focused interface, automated checks, browser verification and showcase materials are delivered. The user subsequently authorised GitHub Pages; public deployment is verified. See docs/showcase_checklist.md for completion evidence and limitations.

## 1. Purpose and user

Build a portfolio-quality historical investigation tool for an e-commerce operations manager.

Decision: Which recurring delivery problems should the team investigate first, and what evidence supports that priority?

The app must lead from a problem to supporting orders and a suggested investigation. Findings are associations, not proof of fault or causal effects. This is a historical case study, not live shipment monitoring.

## 2. Data and acquisition

Primary source: Olist's Brazilian E-Commerce Public Dataset:
https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce

Acquire orders, order items, customers, sellers, products, category translations and reviews. Payments are optional and excluded from the initial scope. Coordinates are unnecessary for the initial release; state pairs are geographic segments, not actual carrier routes.

Record download URL, retrieval date, dataset license, file sizes and SHA-256 checksums. Verify redistribution conditions before packaging data for hosting. Preserve source files unchanged. If the official download requires credentials, check an attributed public mirror and validate its schema and provenance; never silently substitute generated records.

Do not publish counts or findings until the actual files have been inspected. Historical dates must be visible throughout the app.

## 3. Questions to answer

1. How often did eligible completed orders miss the promised delivery date?
2. Did late orders spend longer before carrier handoff, after handoff, or both?
3. Which sufficiently large seller and seller-state/customer-state segments have unusually high late rates?
4. Which problem segments account for the most late orders?
5. Are late deliveries associated with worse review scores?
6. Do investigation priorities identified in an earlier period persist in a later period?

## 4. Data model and correctness rules

- Orders: one row per order_id; this is the main metric grain.
- Items: one row per (order_id, order_item_id).
- Customers: join through customer_id; customer_unique_id identifies repeat customers but retention is outside scope.
- Sellers and products: unique seller_id and product_id dimensions.
- Reviews: inspect duplicate review IDs and multiple reviews per order. Select one review deterministically by latest answer timestamp, then review creation timestamp and review ID; retain coverage and ambiguity counts. Check selected scores are integers 1 through 5.
- Aggregate item amounts and seller/category counts before joining to orders. Never sum order-level amounts after expanding item rows.
- Use single-seller orders for seller attribution and geographic seller/customer comparisons. Show excluded multi-seller volume. Single-category orders support category attribution; show multi-category orders separately.
- Keep missing dimensions as Unknown where valid; do not drop orders silently.
- Report separate eligibility for each metric: a missing handoff date does not automatically invalidate a usable delivery-date comparison.
- Preserve exceptions and exclusion reasons in a quality report; do not impute delivery outcomes.

The source contains an order-level carrier-handoff timestamp. It does not identify carriers or provide complete per-item shipment histories. Seller/transport responsibility cannot be established from durations alone.

## 5. Metric contract

Use source calendar dates without assuming an undocumented timezone conversion.

| Metric | Definition |
| --- | --- |
| Eligible completed orders | Delivered status, valid purchase/delivery/promised dates, delivery not before purchase, promised date not before purchase |
| Late order | Actual delivery calendar date is after promised delivery calendar date; delivery on the promised day is on time |
| Late rate | Late eligible orders / eligible completed orders |
| Days late | max(0, delivery date minus promised date), in calendar days |
| Fulfilment duration | Delivery timestamp minus purchase timestamp, in elapsed days |
| Pre-handoff duration | Carrier-handoff minus approval timestamp; only where chronology and both timestamps are valid |
| Post-handoff duration | Delivery minus carrier-handoff timestamp; only where chronology and both timestamps are valid |
| Low review rate | Selected review score <= 2 / orders with a valid selected review, split by late/on-time status |
| Merchandise value on late orders | Sum of item prices on eligible late orders, labelled BRL; this is neither profit nor demonstrated lost revenue |

Display denominators and eligible/excluded counts. Show median and 90th percentile durations rather than relying only on means.

Approval delay and purchase-to-handoff may be separate contextual measures; never label approval-to-handoff as the whole purchase-to-delivery process.

## 6. Investigation priorities

Initial review threshold: at least 50 eligible orders per segment; configurable and disclosed. Show 95% Wilson intervals for late rates and flag small samples. The threshold is a project policy, not an industry standard.

Compare each segment with an appropriate peer group (for example the same destination state and period), display both sample sizes, and mark weak comparison evidence. State peer limitations and changing category mixes.

Rank qualifying segments by observed late-order count; display rate difference from peers, duration breakdown and sample size as supporting evidence. Do not invent a weighted risk score or claim a causal root cause.

Examples of suggested actions:
- Longer pre-handoff duration: review seller processing and handoff practices.
- Longer post-handoff duration: investigate transport timing and delivery promises.
- Sparse evidence: collect more data before prioritising.

Each recommendation links to the underlying segment filters and example orders. No causal conclusions, savings claims or customer-contact automation.

## 7. Temporal validation

Choose complete consecutive purchase-month cohorts after profiling coverage; omit sparse opening months and incomplete closing cohorts using a declared maturity buffer. Record the chosen cutoff and sensitivity to that buffer.

Use earlier cohorts for exploration and a later contiguous period for validation. Before freezing priorities at a cutoff, use only orders whose outcomes were available by that cutoff. Orders still unresolved at cutoff are disclosed separately. Reviews used in earlier-period analysis must have answer timestamps by the cutoff.

Freeze segment definitions, minimum volumes, peer rules and top-K selection before examining validation outcomes. Report how many selected segments have sufficient later-period support, their later late rates, and the share of later late orders they cover. Compare with a simple prior-volume-based top-K selection of the same segment type. Report overlap and uncertainty; persistence does not establish intervention effectiveness.

Do not tune priorities repeatedly on the validation period. If results do not persist, explain that honestly. Historical current-status files lack complete status-change logs, so this is a retrospective validation with explicit visibility limits, not a perfect historical production replay.

## 8. Web interface

Light background, readable dark text and restrained teal/amber/red accents. Responsive desktop-first layout, keyboard-accessible controls, clear labels and useful empty states.

### Overview
Date range, destination state and seller filters; eligible orders, late rate, median lateness among late orders and monthly trend. Show dataset dates and denominator notes.

### Delay investigation
Compare pre/post-handoff durations; seller and geography tables; filters that retain cohort definitions; visible sample sizes and comparison limits.

### Investigation queue
Prioritised segments, observed problem size, comparison evidence, suggested next investigation and CSV export. Clearly distinguish historical evidence from proposed actions.

### Order evidence
Search order ID; paginated matching orders; purchase/approval/handoff/promise/delivery timeline; late calculation; seller ambiguity and quality flags. Export the filtered records.

### Data quality and validation
Source attribution, definitions, missingness, chronology exceptions, exclusions, multi-seller restrictions, review coverage and later-period validation results.

## 9. Technology and folder structure

Python for reproducible preparation, SQLite for inspectable SQL analysis, and a static HTML/CSS/JavaScript web interface consuming generated analytical data. Prefer standard-library ingestion/SQL where practical; add a dependency only when needed. This avoids an unnecessary separate API and makes the portfolio app straightforward to host. SQL remains visible and reusable rather than hidden inside UI calculations.

Load order-detail data on demand or in bounded chunks; do not ship all raw tables or perform large joins in the browser. Verify filter results against SQL. Public deployment contains only permitted, anonymised, derived records.

```text
DispatchLens/
  PROJECT_PLAN.md
  README.md
  data/
    raw/                 # original downloads, ignored by Git
    processed/           # generated SQLite database, ignored by Git
  scripts/
    acquire_data.py
    build_database.py
    export_app_data.py
    validate.py
  sql/
    01_schema.sql
    02_quality_checks.sql
    03_order_facts.sql
    04_segment_analysis.sql
    05_temporal_validation.sql
  docs/
    data_dictionary.md
    metric_definitions.md
    data_quality_report.md
    findings.md
    interview_guide.md
  tests/                 # meaningful checks on joins, metrics and exports
  dist/
    index.html
    assets/
    data/                # generated app artifacts
```

## 10. Execution stages and completion gates

1. Acquire and profile: verify files, license, keys, chronology, nulls, date coverage and join multiplicity. Output: source manifest and quality report.
2. Build SQL model: produce order facts with independent eligibility flags. Output: documented database and metric definitions.
3. Investigate: calculate real trends, peer comparisons and evidence-based priorities. Output: findings with reproducible queries.
4. Validate: freeze rules and test later cohorts. Output: results including failures and limitations.
5. Build interface: connect all five screens to real exported analysis, implement filters, order search and CSV exports.
6. Verify: check known boundary cases, reconciliation, filter parity, browser interactions, responsive layout and download correctness. Publish with visible source/license attribution once dataset redistribution is cleared.
7. Prepare portfolio: concise README, architecture/data-model explanation, findings report, screenshots, demo walkthrough, defensible resume bullet and interview guide tied to actual code/results.

At each stage write a brief explanation of what changed, why it matters and how to reproduce it. This supports learning the project rather than only receiving finished code.

## 11. Acceptance criteria

- One documented rebuild command reproduces the database, analytical results and web data from the source files.
- Order counts and amounts reconcile before and after dimension joins.
- Same-day promised deliveries, missing handoffs, reversed dates, multi-item and multi-seller orders have verified behavior.
- Every displayed metric and recommendation has a traceable SQL definition and visible denominator.
- Validation uses no unavailable future delivery/review outcomes when selecting earlier-period priorities.
- Filters, search, navigation and exports work with actual data; empty states are readable.
- A later-period validation report exists whether or not the findings persist.
- Three substantive findings are written only if supported by the data; recommendations are labelled as proposals.
- The local app loads successfully and the underlying source is organised for a recruiter to inspect. GitHub Pages publication is now explicitly authorised and verified.
- Interview documentation explains joins, grain, eligibility, confounding, validation and limitations using this project's actual examples.

## 12. Scope boundaries

Initial release excludes live tracking, machine-learning prediction, login, carrier rankings, maps, chatbots, arbitrary CSV ingestion, and claimed business savings. These features are unnecessary for the selected analyst decision and would weaken focus.

## 13. Authorised refinement

Prioritise correctness and usability before feature breadth. Put filtered evidence-backed conclusions first, with paths to supporting orders. Separate delay stages, sellers, geography, products/freight, customer experience, quality and fixed validation into focused routes while retaining queue and evidence.

Use acquired categories, weights, freight and timestamps with explicit eligibility. Preserve order grain, late-rate definition and frozen priority rules. Evaluate additional sources for provenance, joinability, coverage and historical visibility before use.

Refinement gates: SQL/UI parity, direct-link/reload persistence, outcome-filtered drill-through, useful empty states, category CSV reconciliation, responsive routes and a successful one-command rebuild. Hosting remains deferred at user request.


## 14. Visual reading refinement

Use a chart-led reading layer: monthly trend, severity breakdown, stage comparisons, geographic/category volume, review-timing comparisons and fixed validation coverage. Keep exact counts, definitions, uncertainty and source identifiers in expandable evidence. Order cards should prioritise dates, destinations and outcomes; seller references are dataset-specific display aliases, not invented business names. Preserve real IDs in source evidence and exports. Filter controls may be collapsed while the applied scope remains visible.

Charts must use shared analytical definitions, labelled scales/units, visible values/denominators, readable empty states and responsive containers. Do not replace a missing metric with zero. Geographic-pair actions that cannot apply an origin filter must explicitly open destination evidence instead of claiming exact-pair evidence.

## 15. Clear page hierarchy

Keep the executive overview limited to core signals, overall trend/severity and links to focused workspaces. Group navigation into Overview, Analysis, Investigation and Methodology. Preserve independent hash routes, filter context and browser history. Detailed geography and full summary evidence belong on focused pages rather than extending the landing page.

## 16. Showcase presentation

Use a persistent desktop sidebar and a restrained light canvas. Keep the overview to three actionable insights and two overall charts; avoid duplicating metrics or the page directory. Preserve eligibility context, source attribution and the focused analytical routes. At narrow widths, navigation uses a collapsible menu without widening the page.

## 17. Local release completion

Complete the agreed scope with a full rebuild, all-route desktop/mobile verification, CSV-to-SQL reconciliation, navigation and boundary-state checks, current screenshots, a concise case study, demo instructions and interview explanations. Mobile navigation uses a collapsible Browse pages menu; desktop charts display the full reporting period. Drill-through preserves browser history and accessible focus. Hosting, a recorded video and production-service certification are not completion gates for this local release.

## 18. Final investigation context

Add only context that improves the existing workflow: a code-native delivery milestone flow, fixed promise-window late-rate comparisons from existing verified timestamps, and expandable priority-group investigation briefs. Keep the overview compact. Show band coverage/uncertainty and stage eligibility; no claim that changing promises or stage timing causes an outcome. Reference SQL and regression checks are required. No new source or hosting is introduced.

## 19. Plain-language trend reading

State the chart question directly, explain higher means more late orders, label the highest qualifying month and show its numerator/denominator in a short takeaway. Retain exact monthly evidence and minimum-volume context.

## 20. Expandable sidebar topics

Use keyboard-accessible topic disclosures in the sidebar. Open the current route group when rendering and use one-open-topic accordion behavior. Keep mobile menu behavior and filter-preserving links.

## 21. Geography count and rate comparison

Show distinct bar charts for affected-order volume and late-delivery rate. Rank rate groups only after the applied minimum eligible volume, disclose counts and Wilson intervals, preserve filter-aware late-order links and stack charts on narrow screens.

## 22. Direct comparisons across analytical routes

Use paired vertical bars on a shared zero-based percentage scale for priority sellers versus destination peers, destinations versus other destinations, and categories versus other single-category orders. Preserve volume charts where useful. Existing late/on-time stage and review comparisons and frozen validation baseline remain available. Keep order evidence and quality views focused rather than forcing unsuitable charts.

## 23. Public GitHub Pages delivery

The user authorised public GitHub Pages hosting on 26 October 2026, superseding local-only delivery. Publish only dist after the JavaScript checks, keep the repository private, and verify public assets, routes, filters, evidence and exports. The public URL is https://visheshgupta0404.github.io/DispatchLens/.
