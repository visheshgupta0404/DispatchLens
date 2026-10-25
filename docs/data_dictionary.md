# Data dictionary

Source row counts and exact original column names: source_manifest.json. Full missingness: audit.json. In-scope raw tables are ingested as TEXT, preserving source values; calculations cast only validated fields.

| Relation | Grain / key | Purpose |
| --- | --- | --- |
| orders | order_id | Status and purchase, approval, handoff, delivery, promise timestamps |
| items | order_id + order_item_id | Seller/product attribution and item price |
| customers | customer_id | Destination state; customer_unique_id is not used |
| sellers | seller_id | Origin state |
| products | product_id | Portuguese category; missing category becomes Unknown |
| translations | product_category_name | English category display |
| reviews | source review records; IDs can repeat | Score and answer/creation ordering |
| item_summary | order_id | Item count, distinct sellers/categories, integer merchandise cents |
| selected_reviews | order_id | Deterministic one-review selection and source multiplicity |
| order_facts | order_id | All source orders with dimensions, metric values and independent eligibility |

## Derived fields

- `purchase_month`: source purchase timestamp YYYY-MM; drives cohort filters.
- `seller_count`: distinct item sellers. Only count=1 gets seller ID/state attribution; no items=0, multiple sellers>1. Unknown state and absent seller ID remain visible.
- `category_count`: distinct categories including Unknown. Multiple categories have a separate label.
- `merchandise_cents`: item prices rounded individually to integer cents, then summed once per order. Freight excluded.
- `eligible`: usable completed delivery comparison (see metric_definitions.md).
- `late`: 1/0 for eligible orders, NULL otherwise. `days_late`: nonnegative calendar-date difference for eligible orders.
- `eligibility_reason`: delivered-status, missing/invalid-date or reversed-date exclusion, otherwise Eligible.
- `pre_days`, `post_days`, `fulfilment_days`: elapsed days, independently nullable; no imputation.
- `review_score`: selected valid integer 1–5 or NULL; `review_count`: records available for the order.

Dates are source-local strings without an assumed timezone conversion. Source keys and timestamps allow evidence traceability; personal free text is never exported. Monthly JSON uses positional records with a versioned-by-commit field list in metadata.json to reduce repeated field-name overhead.

## Refinement: context and timing metrics

- freight_cents: sum item freight charges in integer cents before joining orders; reconcile against source item charges. Orders without items are excluded from freight/merchandise ratios.
- weight_known_items: items whose matched product has positive recorded weight. total_weight_kg requires complete positive item coverage. Weights are source product attributes, not measured parcel weight. Raw products include two blank and four non-positive weights; the default cohort has complete weight for 83,680 / 83,696 eligible orders.
- promised_days: promise calendar date minus purchase calendar date, with valid promise timestamp >= purchase. approval_days: elapsed purchase-to-approval days with valid chronology.
- review_after_delivery_days: answer minus delivery timestamp in elapsed days. Negative values intentionally mean answered before delivery. Zero enters the on/after-delivery subset; unavailable dates give NULL.
- Blank category names become Unknown before grouping. Category comparisons require category_count=1 and disclose other orders separately.

Export schema_version=2 defines field ordering. Monthly records are checked against that field count before use; incompatible data produces a rebuild message instead of undefined metrics.
