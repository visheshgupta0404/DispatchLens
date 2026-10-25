# Additional data review and refinement choices

Reviewed 2026-10-25 against the official [Olist data card](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce) and Kaggle metadata. The API reports currentVersionNumber=2, matching the checksum-pinned version already acquired. No newer official order dataset was identified in this check; this is not a claim that no other relevant dataset exists.

## Existing data now used more fully

| Source | Added evidence | Analytical rule |
| --- | --- | --- |
| Item freight_value | Freight charges and freight/merchandise ratio | Aggregate integer cents before joining orders; charges are not carrier cost or profit |
| Product category and translation | Category late volume, rates and uncertainty | Single-category attribution; retain Unknown and disclose multi-category exclusions |
| Product weight | Recorded order weight and weight-band comparisons | Sum only when every item has positive known weight; never use a partial total |
| Purchase, approval and promise timestamps | Approval delay and promise lead time | Elapsed days for approval; calendar days for promise; independent chronology eligibility |
| Selected review answer timestamp | Score distribution and timing sensitivity | Retain the same selected review; separate before delivery, on/after delivery and unknown timing |

No additional external records were needed. These fields come from the verified source and preserve order grain.

## Other available data considered

- Payments are already in the acquired archive. Tender and instalments describe commercial context but do not directly identify shipment problems. They remain a possible focused future investigation, rather than a new causal explanation for delays.
- Geolocation is also in the archive. ZIP coordinates do not reveal carrier identity, actual paths or shipment distance travelled. State comparisons answer the current question without a coordinate join or map.
- The official card links a separate Olist marketing funnel. Its licence, temporal coverage, join coverage and historical availability have not been audited here. Seller acquisition is a different decision; it is not silently joined into shipment evidence or frozen validation.
- Real organisational data worth requesting would include per-item shipment events, carrier/service IDs, promise revisions, refunds and support contacts. None is supplied by the acquired source. These are future data requirements, not implemented features or invented records.

## Evidence worth presenting first

Default January 2017–June 2018 purchase cohorts:

- March 2018 has the highest observed monthly late rate among months with at least 50 eligible orders: 1,328 / 7,003 (19.0%). This is a descriptive maximum, not a significance test.
- 2,737 / 5,930 late orders (46.2%) were more than seven calendar days late.
- RJ contributes the largest destination late volume: 1,436 / 10,891 eligible orders, representing 24.2% of all filtered late orders. Volume and rate answer different questions.
- Bed/bath/table has the largest observed late count among qualifying single-category groups: 648 / 8,025 eligible orders. Destination, month and category mix can confound comparisons.
- 4,165 / 5,793 selected reviews on late orders predate delivery. On/after-delivery low scores are 329 / 1,628 (20.2%) for late orders versus 7,286 / 77,147 (9.4%) for on-time orders. The unrestricted comparison is 64.2% versus 9.5%.

Reproduce using scripts/rebuild.py, the SQL reference queries and context_reference.json. Both review comparisons are descriptive. The source says surveys can be issued at receipt or when the promise date is due; a pre-delivery score need not describe the completed delivery experience.

## Final review — 26 October 2026

Rechecked the official Olist data page (https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce); its explorer still displayed Version 2. This check did not identify a newer official order release. Reuse the acquired purchase/promise timestamps for fixed delivery-window context and existing late/stage fields for investigation briefs. Payments, geolocation and the separate marketing funnel still do not supply missing carrier/service milestones or demonstrate causal explanations, so no extra records are silently joined. The archive and order-grain source manifest stay unchanged.
