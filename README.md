# DispatchLens

DispatchLens helps e-commerce operations teams prioritize delivery delays and inspect the orders behind each finding. It uses 99,441 historical orders from Brazil’s Olist marketplace.

I built the Python data audit and rebuild pipeline, the order-level SQLite model, the later-period validation, and the JavaScript dashboard with filters, timelines and CSV exports.

**[▶ Try the live dashboard](https://visheshgupta0404.github.io/DispatchLens/)** · [Case study](docs/case_study.md) · [Demo guide](docs/demo_guide.md)

![Python](https://img.shields.io/badge/Python-3.11+-3776AB?logo=python&logoColor=white)
![SQLite](https://img.shields.io/badge/SQL-SQLite-003B57?logo=sqlite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)

![DispatchLens dashboard](docs/images/overview.png)

**Skills shown:** data cleaning and auditing, SQL data modelling, metric design, time-based validation, dashboard building, automated testing, CI/CD to GitHub Pages.

## The business question

Which recurring delivery problems should an operations team investigate first, and which orders support that decision?

DispatchLens connects a concise overview to delivery-stage analysis, seller/destination/category comparisons, customer review context, a priority queue and individual order timelines. Filters, evidence links and CSV exports preserve the selected investigation scope.

## Main findings

For January 2017–June 2018 purchase cohorts:

- **7.09% late:** 5,930 of 83,696 eligible completed orders missed the promise; median lateness was seven calendar days.
- **Review timing matters:** 71.9% of selected reviews on late orders predate delivery. The on/after-delivery low-score comparison is 20.2% versus 9.4%; it is descriptive, not causal.
- **Priorities show later concentration:** ten sellers selected using earlier late counts cover 12.6% of later single-seller late orders, versus 9.7% for a prior-volume baseline.

Read the [findings](docs/findings.md), [metric definitions](docs/metric_definitions.md) and [verification record](docs/verification.md) for denominators, exclusions and limitations.

## Quick start with the committed dashboard

From the repository root, serve the committed dashboard with Python:

```powershell
python -m http.server 8765 --bind 127.0.0.1 --directory dist
```

Open [the local dashboard](http://127.0.0.1:8765/). This path requires Python only.

## Reproduce the analysis

Requirements: **Python 3.11+** and **Node.js 18+**. The preparation pipeline uses the Python standard library.

```powershell
python scripts/rebuild.py
```

The command restores missing inputs from the pinned Olist v2 ZIP, builds the SQLite model, exports the dashboard data and SQL test fixtures, then runs 20 Python tests and three JavaScript suites. The committed manifest supplies the expected checksums. With verified CSVs or the pinned ZIP at `data/raw/olist-v2.zip`, the rebuild can run offline. Git excludes raw inputs.

To run interface checks without rebuilding:

```powershell
node tests/test_js_parity.cjs
node tests/test_routes.cjs
node tests/test_visuals.cjs
```

## Repository structure

```text
DispatchLens/
├── .github/workflows/pages.yml   # Verified static-site deployment
├── dist/                        # Published website
│   ├── index.html
│   ├── assets/                  # Interface, shared calculations and charts
│   └── data/                    # Licensed monthly facts and runtime metadata
├── scripts/                     # Acquire, audit/model, export and rebuild
├── sql/                         # Ordered schema, metrics and analysis queries
├── tests/
│   ├── fixtures/                # SQL references used by regression checks
│   ├── test_metrics.py
│   └── test_*.cjs               # Analytical parity, routing and rendering
├── docs/                        # Case study, definitions and verified evidence
│   └── images/overview.png      # One current dashboard preview
├── AGENTS.md                    # Project working conventions
├── PROJECT_PLAN.md              # Scope and acceptance criteria
├── .gitattributes               # Consistent text line endings
└── .gitignore                   # Inputs, secrets, caches and local files
```

Local `data/raw/` and `data/processed/` directories are created by the pipeline and excluded from Git. `dist/` is intentionally tracked because GitHub Pages serves it directly. Test-only reference files live in `tests/fixtures/`, outside the published website.

## How it works

`Official CSVs → checksum audit → item/review aggregation → order-grain SQL facts → monthly JSON → charts → order evidence`

Items are aggregated before joining orders to avoid duplicated counts and amounts. Each metric has independent eligibility. Seller attribution uses single-seller orders; external peers exclude the focal group. Later-period validation freezes priorities before the evaluation period. See the [data dictionary](docs/data_dictionary.md) and [quality report](docs/data_quality_report.md).

## Deployment and source

GitHub Actions checks analytical parity, routing and chart rendering, then publishes **only `dist/`** to GitHub Pages. [Deployment and recovery notes](docs/deployment.md).

Source: [official Olist Brazilian E-Commerce dataset](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce), version 2, under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). [Provenance and checksums](docs/source_manifest.json) · [Adapted-data license](dist/data/LICENSE.md).

## Limitations

This is historical Brazilian data, not Indian delivery performance or live shipment monitoring. Carrier identities, full status histories, source timezone and extraction time are unavailable or undocumented. Associations do not establish fault, intervention benefit, savings or lost revenue. Broad periods load roughly 32 MB of derived JSON; production-scale use would need a different serving strategy.

Comparison workspaces support search, a default 15-group slider, late-rate/late-count measures and sorting. Every selected state, seller or category retains its name within one shared-scale chart. Increasing the count compacts that plot without adding charts or horizontal scrolling. Hover, touch or keyboard focus provides readable details.
