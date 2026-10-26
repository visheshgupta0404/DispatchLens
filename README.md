# DispatchLens

A historical delivery-delay investigation workspace built with Python, SQLite and a static web interface. It helps an operations manager prioritise recurring problems, inspect the supporting orders and export an investigation list.

**Live showcase — 26 October 2026.** [Open DispatchLens](https://visheshgupta0404.github.io/DispatchLens/). Published through GitHub Pages; the source repository remains private. See the [release checklist](docs/showcase_checklist.md) for verified checks and limits.

![DispatchLens overview](docs/screenshots/release/live-overview.png)

Start with the [case study](docs/case_study.md), [five-minute demo](docs/demo_walkthrough.md), or [interview guide](docs/interview_guide.md). [All current screenshots](docs/screenshots/release/README.md) are available for a portfolio walkthrough.

## Run it

To view the committed dashboard, only Python is needed:

```powershell
python -m http.server 8765 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:8765 . This is a local address, not a public portfolio link. The committed web artifacts can be served without rebuilding or downloading raw data.

To reproduce and verify the analysis, install Python 3.11+ and Node.js 18+, then run `python scripts/rebuild.py`. Rebuild acquires the official version-2 source if absent, verifies source checksums, builds SQLite, exports monthly analytical records and runs Python and JavaScript tests. With source files present it runs offline. The pipeline has no third-party Python dependencies.

## What the evidence shows

For January 2017–June 2018 purchase cohorts:

- 5,930 of 83,696 eligible completed orders were late: **7.09%**. Median lateness was **seven calendar days**.
- Low selected review scores occurred in **64.2%** of reviewed late orders versus **9.5%** of reviewed on-time orders, but **71.9%** of selected late-order reviews predate delivery. The on/after-delivery subset gives **20.2% versus 9.4%**; neither comparison is causal.
- Ten sellers selected using earlier late-order counts covered **12.6%** of later single-seller late orders, versus **9.7%** for a prior-volume baseline. All ten had at least 50 later eligible orders.

See [findings](docs/findings.md), [quality audit](docs/data_quality_report.md) and [frozen validation details](docs/temporal_validation.json) for denominators and limitations. No causal, savings or lost-revenue claim is made.

## Investigation workflow

1. **Summary:** main takeaways, a monthly line chart and a labelled lateness breakdown, with links to supporting evidence.
2. **Delay stages, Sellers and Geography:** a visual delivery journey, promise-window late rates, paired seller/destination comparisons, and separate operational comparisons with eligibility, uncertainty and same-destination peers.
3. **Products & freight and Customer experience:** category evidence, complete recorded weights, freight charges, scores and review timing.
4. **Queue and Order evidence:** readable priority/order cards, expandable investigation briefs, late/severe/excluded outcome filters, source timelines and CSV exports.
5. **Data quality and Validation:** source limitations separately from the fixed later-period evaluation.

Use the sidebar on desktop or **Browse pages** on mobile. Open **Filter this analysis** to change months, destination, seller, category or minimum volume. Direct route links retain applied filters across navigation and reload; order links preserve search/outcome. Drill-through creates a browser-history entry so Back returns to the prior analysis. Seller filtering retains external destination/period/category peers. State pairs are geographic segments, not carrier routes. Fixed validation remains independent of interactive filters.

A key refinement: **4,165 / 5,793** selected reviews on late orders predate delivery. On/after-delivery answers give a **20.2% versus 9.4%** low-score comparison, versus **64.2% versus 9.5%** across all selected reviews. These describe different reviewed populations; neither is causal. See [additional data review](docs/data_opportunities.md).

Charts now lead the focused pages: elapsed-day stage comparisons, destination/category late-order counts, review-timing comparisons and fixed validation coverage. Values, units and denominators remain visible. Exact tables and source IDs are available in expandable evidence rather than dominating the page. Seller 0001-style labels are display aliases for this dataset, not actual business names; exports retain both labels and source identifiers.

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
| `tests/` | 20 Python checks, SQL/UI parity and route/loading regression checks |
| `docs/` | Definitions, findings, interview guide and walkthrough |
| `dist/` | Deployable light-theme interface and adapted analytical data |

The SQLite database is local and ignored. Shared analytical helpers keep definitions consistent across routes. The browser performs no raw-table joins. It fetches only selected month files; the largest month is bounded by actual source cohort size. Broad ranges still transfer tens of megabytes, a documented static-site tradeoff. Order IDs and seller IDs are opaque source identifiers; customer IDs, review text and addresses are omitted.

## Source, licensing and privacy

[Olist Brazilian E-Commerce Public Dataset](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce), official version 2, [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). [Manifest](docs/source_manifest.json) records retrieval, file sizes and SHA-256 hashes. [Adapted data notice](dist/data/LICENSE.md) describes changes and licensing. Payments and geolocation are outside the analysis.

The GitHub repository remains **private**. Source access for recruiters must be granted explicitly by the owner. The public dashboard is hosted on GitHub Pages; only the dist artifact is published. Raw source files, credentials and local databases are ignored.

## Limitations

Historical current statuses cannot reproduce every past status transition. Source timezone and extraction timestamp are undocumented. Maturity buffers reduce but cannot eliminate selection bias. Review selection/coverage, category mix, seasonality and segment selection affect interpretation. Duration differences do not establish seller or carrier responsibility. Wilson intervals describe binomial rate uncertainty without adjustment for dependence or multiple comparisons.

Navigation groups the focused pages into **Overview**, **Analysis**, **Investigation** and **Methodology**. The summary contains core signals and overall charts, with a desktop sidebar for deeper workspaces. Each route has its own URL and preserves applied analysis filters.
