# DispatchLens: portfolio case study

## Business question

Which recurring delivery problems should an e-commerce operations team investigate first, and which orders support that decision? The intended user is an operations manager reviewing historical performance. The output is a prioritised investigation list with comparison evidence and traceable order timelines.

## Data and scope

Official Olist Brazilian E-Commerce dataset, version 2: 99,441 orders, 112,650 item rows and 99,224 review records. Main reporting cohorts are January 2017–June 2018. The source is Brazilian; these rates are not estimates for India. Olist supplies the promised and actual dates, handoff milestones, sellers and reviews needed for this question. See the [Indian alternatives review](india_dataset_review.md) and [source manifest](source_manifest.json).

## Analytical approach

```mermaid
flowchart LR
  A[Official CSVs] --> B[Verify checksums and audit keys]
  B --> C[Aggregate items and select one review]
  C --> D[SQLite: one row per order]
  D --> E[Monthly analytical JSON]
  E --> F[Charts and focused investigation pages]
  F --> G[Order timeline and CSV evidence]
```

Items and reviews can multiply rows. I aggregate item prices, freight and seller/category counts before joining orders, then select one review deterministically. Reconciliation checks preserve all orders and monetary totals. Eligibility is metric-specific: missing handoff timing does not invalidate a usable promised-versus-actual delivery comparison.

Late means delivery on a later calendar date than promised. Same-day delivery is on time. Seller attribution uses single-seller orders; multi-seller orders remain in overall delivery metrics.

## Findings and proposed actions

| Evidence | Operational interpretation | Proposed next step |
| --- | --- | --- |
| 5,930 / 83,696 eligible orders late (7.09%); median lateness seven days | Promise misses affect a historical order population | Use late counts, rates, peer support and stage durations to choose investigation groups |
| March 2018: 1,328 / 7,003 late (19.0%) | Highest observed monthly rate under the default minimum-volume rule | Compare product/destination mix, processing and transport timing for that cohort |
| 4,165 / 5,793 selected reviews on late orders precede actual delivery | Scores cannot all be described as feedback on completed delivery | Present timing and coverage alongside score comparisons |
| Frozen top-ten sellers cover 387 / 3,068 later late orders (12.6%), versus 298 / 3,068 (9.7%) for prior volume | Earlier late-count selection identifies some later concentration | Treat it as evidence for investigation, not prediction or demonstrated intervention benefit |

The unrestricted low-score comparison is 64.2% for reviewed late orders versus 9.5% for reviewed on-time orders. Among reviews answered on/after delivery, it is 20.2% versus 9.4%. These describe different selected populations; neither identifies a causal effect.

## Validation and quality

Twenty Python tests check chronology boundaries, join grain, integer-cent reconciliation, export privacy and cutoff visibility. Three JavaScript suites check SQL/UI parity, route/loading behavior and chart rendering. The final browser pass covers all ten routes on desktop/mobile, drill-through, reload, Back, timelines and downloaded CSV reconciliation. See the [release checklist](showcase_checklist.md) and [verification record](verification.md).

The frozen study selects sellers using 2017 outcomes visible before 1 February 2018 and evaluates February–June 2018; January is a maturation gap. Reviews do not influence selection. Rules and results are [inspectable](temporal_validation.json).

## Limits and handoff

This is a hosted historical portfolio case study, not a live shipment service. Source extraction time/timezone and status histories are incomplete; carriers are not identified. Rates and durations do not establish responsibility, savings or lost revenue. Broad periods load roughly 32 MB of derived JSON; production-scale use would need a different serving strategy.

The [public dashboard](https://visheshgupta0404.github.io/DispatchLens/) is hosted on GitHub Pages. The repository remains private; source access is granted separately by the owner. Adapted data retains CC BY-NC-SA 4.0 attribution and noncommercial/ShareAlike conditions.
