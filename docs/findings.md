# Findings

Reproduce with `python scripts/rebuild.py`. Scope: January 2017–June 2018 purchase cohorts. These are observed associations.

1. **Delivery promise misses.** 5,930 of 83,696 eligible completed orders were late (7.09%); 2,592 orders were excluded. Median lateness among late orders was 7.0 calendar days. Merchandise value on these orders was BRL 896,784.50; this is not lost revenue.

2. **Review association.** Low review scores occurred in 3,717/5,793 reviewed late orders (64.2%) and 7,315/77,319 reviewed on-time orders (9.5%). Review coverage and selection can bias this comparison; it does not establish causality.

3. **Later-period prioritisation.** The frozen ten sellers ranked by earlier observed late-order count covered 12.6% of later single-seller late orders. Prior-volume top ten covered 9.7%; selection overlap was 7/10. 10/10 priorities had at least 50 later eligible orders.

## Investigation proposals

Use the queue to inspect high-volume problems with same-destination peers. Longer pre-handoff times suggest reviewing processing and handoff practices; longer post-handoff times suggest reviewing transport timing and promises. Neither establishes responsibility.

## Validation limits

See temporal_validation.json for frozen rules, individual segments, support and intervals, unresolved orders and 30/60/90-day buffer sensitivity. Current statuses lack status-change histories. Seller/category mix and seasonal changes confound comparisons. The nominal observation boundary is a cohort policy, not a documented extraction timestamp. January 2018 is a maturation gap. Reviews never influence priority selection.
