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
