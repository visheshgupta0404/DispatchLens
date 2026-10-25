# Metric definitions and traceability

| Metric | Definition | Implementation |
| --- | --- | --- |
| Eligible completed | Delivered status; parseable purchase/delivery/promise; delivery and promise >= purchase | sql/03_order_facts.sql |
| Late | Actual delivery calendar date > promise calendar date | sql/03_order_facts.sql |
| Late rate | Late eligible / eligible completed; empty denominator is unavailable | sql/06_filter_metrics.sql; app stats() |
| Days late | max(0, delivery date minus promise date) | sql/03_order_facts.sql |
| Merchandise on late orders | Sum of order-level item-price cents for eligible late orders / 100 | sql/06_filter_metrics.sql |
| Pre-handoff | Handoff minus approval, with approval >= purchase and handoff >= approval | sql/03_order_facts.sql |
| Post-handoff | Delivery minus handoff, with handoff >= purchase and delivery >= handoff | sql/03_order_facts.sql |
| Fulfilment | Delivery minus purchase for eligible completed orders | sql/03_order_facts.sql |
| Low reviews | Selected score <=2 / valid selected scores, split by eligible late/on-time | export_app_data.summary(); qualityView() |
| Review coverage | Valid selected reviews / eligible completed orders in the outcome group | qualityView() |
| Segment rank | Observed late-order count descending; qualifying volume >= configurable 50 default | sql/04_segment_analysis.sql; segments() |
| Peer rate | Other single-seller eligible orders in same destination and selected period | sql/07_peer_comparisons.sql; segments() |
| Rate difference | Focal rate minus peer rate, percentage points | segments() |

UI pre/post durations use eligible completed orders as the contextual population, then exclude missing/reversed intervals independently. Missing handoff never removes an otherwise usable order from late rate. Unknown dimension values do not silently remove orders. Seller selection restricts focal orders to unambiguous seller attribution but leaves external peers available.

Quantiles use sorted non-null values and linear interpolation at `(n-1)*p`, p=0.5/0.9. Each duration displays valid and excluded counts. Wilson 95% intervals use z=1.95996398454 and no continuity correction. Minimum segment volume 50 and weak-peer threshold 50 are project policies. They are not industry standards or significance tests. Small segments can be explored by lowering the disclosed threshold; intervals remain visible.

Review ordering: answer timestamp descending, creation timestamp descending, review ID descending. Exact ties use score/title/message descending so physical input order cannot change the result. Coverage/multiplicity are audited. Selected review scores outside 1–5 are NULL. Review text is not used analytically. No earlier review-based selection is performed; therefore later reviews cannot leak into frozen priorities.

`tests/test_metrics.py` checks SQL contracts, joins and exports. `tests/test_js_parity.cjs` checks the actual JavaScript aggregation functions against SQL reference filters and protects seller-filter peer behavior. Browser verification adds interaction, download and rendered-result checks.

## Insight-led refinement contracts

| Evidence | Denominator / rule | Definition |
| --- | --- | --- |
| Severity | On time; 1-3, 4-7, 8-14, 15+ days late among eligible completed | Analytics.severity; order facts |
| More than seven days late | Eligible days_late>7; share of late orders when labelled | sql/08_context_metrics.sql |
| Highest monthly rate | Observed maximum among months meeting applied volume | Analytics.executive; not a significance claim |
| Categories | Single-category eligible orders; applied minimum; Wilson intervals | sql/09_category_evidence.sql |
| Freight ratio | Median order freight / merchandise where items exist and merchandise>0 | Analytics.freightRatio |
| Recorded weight | Sum product weights only with complete positive item coverage | sql/03_order_facts.sql |
| Review timing | Same selected score; before vs on/after delivery, missing timing disclosed | sql/10_review_experience.sql |

The timing restriction changes the reviewed population; it is not a causal correction. Both unrestricted and restricted comparisons are shown. Surveys can be issued when the promised date is due before actual delivery.

Applied period, destination, seller, category and minimum are encoded in route links. Order links include search/outcome. Focal sellers retain external destination/period/category peers. Draft controls do not silently change displayed calculations: loading and rendering use an immutable applied snapshot. Late/severe evidence excludes metric-ineligible records.


## Visual reading layer

Charts use the same Analytics functions and order facts as the exact evidence. Count bars start at zero and show their common maximum; rate comparisons disclose a common percentage scale; duration bars show median elapsed days and usable interval counts. The monthly line chart plots observed purchase-month late rates and leaves gaps for unavailable rates. Severity segments sum to the eligible-order population; their legend carries exact counts and percentages. No missing measurement is rendered as an observed zero.

Primary tables are moved into expandable details. A seller display reference is only a lookup label for an existing source key, stable within this dataset; full identifiers remain available in evidence and CSVs. Order evidence uses 12 cards per page, with source IDs collapsed by default. Tests cover chart output and the underlying SQL parity separately.
