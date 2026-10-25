# DispatchLens

A historical delivery-delay investigation workspace built with Python, SQLite and a static web interface. It helps an operations manager prioritise recurring problems, inspect the supporting orders and export an investigation list.

## Run it

Python 3.11+ and Node.js 18+ are required for rebuild and verification. The pipeline has no third-party Python dependencies.

```powershell
python scripts/rebuild.py
python -m http.server 8765 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:8765 . Rebuild acquires the official version-2 source if absent, verifies source checksums, builds SQLite, exports monthly analytical records and runs Python and JavaScript tests. With source files present it runs offline. The committed web artifacts can be served without rebuilding.

## What the evidence shows

For January 2017–June 2018 purchase cohorts:

- 5,930 of 83,696 eligible completed orders were late: **7.09%**. Median lateness was **seven calendar days**.
- Low selected review scores occurred in **64.2%** of reviewed late orders versus **9.5%** of reviewed on-time orders. This is an association.
- Ten sellers selected using earlier late-order counts covered **12.6%** of later single-seller late orders, versus **9.7%** for a prior-volume baseline. All ten had at least 50 later eligible orders.

See [findings](docs/findings.md), [quality audit](docs/data_quality_report.md) and [frozen validation details](docs/temporal_validation.json) for denominators and limitations. No causal, savings or lost-revenue claim is made.

## Investigation workflow

1. **Overview:** choose purchase cohorts, destination and optional single seller; inspect late counts, rates and monthly changes.
2. **Delay investigation:** compare eligible pre/post-handoff durations and seller/geographic segments with same-destination peers.
3. **Investigation queue:** rank by observed late-order count, inspect intervals and peer support, export CSV, drill into matching orders.
4. **Order evidence:** search a complete or partial order ID, paginate, inspect timestamps and quality flags, export matching records.
5. **Quality & validation:** inspect exceptions, review coverage, fixed later-period results and maturity sensitivity.

A seller filter changes focal metrics while preserving other sellers in the destination/period peer population. State pairs represent geographic segments, not observed carrier routes. The fixed validation report is labelled independently of interactive filters.

## Architecture and reproducibility

`Official CSVs → checksum verification → raw SQLite tables → item aggregation + selected reviews → order_facts → monthly JSON → browser workspace`

| Location | Reviewable evidence |
| --- | --- |
| `scripts/acquire_data.py` | Version-pinned official acquisition and manifest |
| `scripts/build_database.py` | Source checks, SQL execution, missingness and integrity audit |
| `sql/03_order_facts.sql` | Grain, eligibility, chronology and selected reviews |
| `sql/04_segment_analysis.sql`, `sql/07_peer_comparisons.sql` | Segment ranking and peer denominators |
| `sql/05_temporal_validation.sql` | Frozen historical visibility and cohort definitions |
| `scripts/export_app_data.py` | Quantiles, Wilson intervals, frozen evaluation and bounded exports |
| `tests/` | Boundary fixtures, source-to-fact reconciliation, SQL/export/JavaScript parity |
| `docs/` | Definitions, findings, interview guide and walkthrough |
| `dist/` | Deployable light-theme interface and adapted analytical data |

The SQLite database is local and ignored. The browser performs no raw-table joins. It fetches only selected month files; the largest month is bounded by actual source cohort size. Broad ranges still transfer tens of megabytes, a documented static-site tradeoff. Order IDs and seller IDs are opaque source identifiers; customer IDs, review text and addresses are omitted.

## Source, licensing and privacy

[Olist Brazilian E-Commerce Public Dataset](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce), official version 2, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). [Manifest](docs/source_manifest.json) records retrieval, file sizes and SHA-256 hashes. [Adapted data notice](dist/data/LICENSE.md) describes changes and licensing. Payments and geolocation are outside the analysis.

The GitHub repository remains **private**. Source access for recruiters must be granted explicitly by the owner; the public demo does not require publishing the repository. Raw source files, credentials and local databases are ignored.

## Limitations

Historical current statuses cannot reproduce every past status transition. Source timezone and extraction timestamp are undocumented. Maturity buffers reduce but cannot eliminate selection bias. Review selection/coverage, category mix, seasonality and segment selection affect interpretation. Duration differences do not establish seller or carrier responsibility. Wilson intervals describe binomial rate uncertainty without adjustment for dependence or multiple comparisons.
