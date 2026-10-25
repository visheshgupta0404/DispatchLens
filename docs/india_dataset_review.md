# Indian dataset suitability review

Reviewed 25 October 2026. Goal: find an Indian source capable of demonstrating DispatchLens's delivery investigation with credible provenance, meaningful operational grain, reproducible metrics and clear permitted use.

## Recommendation

**Delhivery is the strongest Indian logistics candidate found in this review, conditional on confirming original provenance/permissions and accepting a different business question.** It can support hub/route-type/trip-duration investigation. It is not an equivalent replacement for Olist's customer-promise, seller/product and review workflow. For the existing question without changing its meaning, keep the currently verified Olist dataset until a stronger Indian source passes the same gates.

This is a bounded search and file inspection, not proof that no suitable Indian dataset exists. No application dataset was replaced.

## What was actually checked

Searched Kaggle, scholarly dataset repositories and relevant source references. Downloaded six Kaggle candidates at explicit versions, read their CSV headers, counted records and recorded archive/file SHA-256 hashes. Delhivery received additional key, coverage and exception profiling. The machine-readable evidence is india_dataset_review_manifest.json. Source cards were checked through Kaggle's public metadata API, including descriptions and uploader-declared licences. Reproduce the pinned CSV hash/schema/count checks and Delhivery profile with python scripts/review_indian_datasets.py; this command passed for all six candidates. Candidate archives/metadata remain ignored under data/raw/candidate_review; archive scripts and private metadata were not executed.

A public uploader's licence label is recorded, not treated as verification of original corporate collection permission or every upstream right. The inspection did not authenticate any Kaggle uploader as the named company's authorised publisher.

| Candidate | Inspected data | Suitability decision |
| --- | --- | --- |
| [Delhivery](https://www.kaggle.com/datasets/santanukundu/delhivery-dataset) | 144,867 records, 24 columns, 14,817 unique trips | Best Indian logistics lead. Needs trip/leg aggregation, clarified provenance and a reframed benchmark question. Uploader labels MIT. |
| [India multi-partner logistics](https://www.kaggle.com/datasets/kundanbedmutha/delivery-logistics-dataset-india-multi-partner) | 25,000 records, 15 columns; expected/actual hours, partners, ratings | Uploader explicitly describes synthetic generation. Useful for practice or labelled simulation, not evidence of real partner performance. No dated events for our temporal validation. Uploader labels CC BY 4.0. |
| [Indian Olist / Flipkart-Meesho-Amazon](https://www.kaggle.com/datasets/mosemoorthy/india-e-commerce-olist-flipkart-meesho-amazon) | Nine files; 20,000 orders, 40,001 items, 19,042 reviews | Closest schema, but uploader says created for an academic project using mixed sources. Authentic observed order/shipment histories and links between borrowed reviews and orders are not established. Do not present as verified platform transactions. Uploader labels CC0. |
| [Amazon Delivery](https://www.kaggle.com/datasets/sujalsuthar/amazon-delivery-dataset) | 43,739 records, 16 columns | Has dates, order/pickup times and delivery duration, but no customer-promised delivery field, seller/item relationship or order-review table. Company-origin claim not independently authenticated. Uploader labels MIT. |
| [DTDC courier](https://www.kaggle.com/datasets/ravindrasinghrana/dtdc-courier-dataset) | 49,639 records, 42 columns; file called Dataset_Generator_for_DTDC.csv | Conflicting provenance signals: card claims real operations but mentions fictional examples; filename suggests generation. Contains personal/contact fields. No explicitly documented customer promise. Expiry Date must not be relabelled as that promise. Uploader labels CC0. |
| [Global e-commerce dataset](https://www.kaggle.com/datasets/parampratap/ecommerce-dataset) | Corporate/stock/financial/macro tables, not shipment orders | Search false positive. Unsuitable for delivery investigation. Metadata licence label and description also differ. |

## Delhivery: what it can demonstrate

- Build an inspectable trip/leg model from repeated observations rather than counting raw rows as shipments.
- Compare actual transit duration against OSRM routing-engine benchmarks, with explicit denominators and handling of invalid durations.
- Compare origin/destination hubs and geographic corridors, subject to location parsing/coverage checks.
- Examine Carting versus FTL trip types and distributions of trip/leg durations.
- Rank sufficiently supported problem groups, inspect underlying trips and export evidence.
- Demonstrate reconciliation, chronology/quality checks, repeated-key handling and later-week evaluation with clearly limited temporal scope.

The proposed question would be: **Which Indian hub-to-hub segments show the largest observed transit-time gaps against routing benchmarks and warrant operational investigation?** Neither a benchmark gap nor route type proves a cause.

## Delhivery: material constraints verified before recommending migration

1. **Grain:** 144,867 rows, 14,817 distinct trip_uuid values and 26,369 distinct combinations of trip, source, destination and OD start time. The latter is a candidate leg key, not yet a validated production grain. Do not count every row as an order or simply discard repeated trip IDs.
2. **Metric meaning:** the card documents actual_time and osrm_time as cumulative. OSRM estimates are routing benchmarks, not customer promises. Summing cumulative rows would inflate trip time. A complete aggregation audit is still needed.
3. **Unknown fields:** the uploader explicitly calls is_cutoff, cutoff_factor and cutoff_timestamp unknown. Do not label is_cutoff as on-time/SLA compliance without authoritative definitions.
4. **Short window:** trip-creation timestamps run from 12 September to 3 October 2018. This cannot reproduce the current multi-month seasonal/holdout design; any week-based holdout needs a new documented protocol.
5. **Exceptions:** 21 negative segment_actual_time values and 2,347 zero segment_osrm_time values. Ratio eligibility and chronology require explicit rules, not silent imputation or division by zero.
6. **Missing location names:** 293 source names and 261 destination names are blank/NaN-like. IDs remain available; missing labels must stay visible.
7. **Missing business relationships:** no Olist-style customer purchase promises, linked products/sellers, order values or selected order reviews. Existing financial and customer-experience screens cannot be retained with invented substitutes.
8. **Provenance:** this is a third-party Kaggle upload. The card's MIT label is not an independently verified release by Delhivery. Historical educational-case references do not by themselves establish original redistribution permission.

## Why a familiar Indian company name is insufficient

The multi-partner card explicitly describes a generator in which weather affects time, delayed flags derive from expected/actual time, and ratings depend on service outcome. Such associations reflect the generator's design. They are not discovered business evidence about named carriers.

The Indian-Olist card says it was constructed for academic use with an Olist-like schema, category sources and separately sourced reviews. Even if some individual source material is real, that does not establish that the joined order/delivery/review records describe observed transactions. A nearly identical schema is not sufficient evidence of suitability.

## Other relevant research checked

- [Roy and Bansal's E-Commerce Dataset](https://data.mendeley.com/datasets/ggbkd8ck3x/1): publication describes 100,000 records from a large retailer in South Asia and provides order/dispatch timestamps, SKU and quantity. More credible documented collection context, but country is not confirmed as India and there is no actual-versus-promised customer delivery pair. Suitable for a different warehouse-fulfilment investigation; not downloaded/profiled here.
- [IISc LPG delivery-sequencing data](https://data.mendeley.com/datasets/mjxnhfxr2t/1): primary description concerns geocoded locations, sequencing choices and a distance matrix in India. Relevant to route sequencing, not evidence of promised-versus-actual customer delivery. Not downloaded/profiled here.

## Next decision

- Preserve DispatchLens's original investigation: keep Olist with clear Brazilian context.
- Prioritise an India-focused logistics case: treat Delhivery as the first candidate for a full provenance/licence and trip-aggregation audit, then redesign the metrics and validation around what the source actually measures.
- Require exact Indian promised-versus-actual e-commerce analysis: seek an authorised anonymised company extract with order ID, promised and actual delivery dates, dispatch/handoff milestones, status and geographic attributes. Request seller/product/review links only where genuinely available. Do not invent fields or infer a promise from a generic duration/expiry column.

No change to the app, source repository visibility or hosting was made during this review. No performance findings about real Indian companies are claimed.
