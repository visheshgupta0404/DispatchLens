# DispatchLens project plan

Status: public portfolio dashboard delivered; repository cleanup and verification completed on 26 October 2026.

Live website: https://visheshgupta0404.github.io/DispatchLens/

## Purpose

Help an e-commerce operations manager choose historical delivery problems to investigate and inspect the supporting orders. Prioritise correctness, reproducibility and clear communication for a data analyst portfolio.

## Scope

- Official Olist Brazilian E-Commerce dataset, version 2; source manifest, checksums and license retained.
- Python standard-library acquisition/audit/export, inspectable SQLite SQL and a static light-theme interface.
- Overview, delay stages, sellers, geography, products/freight, customer experience, priority queue, order evidence, quality and frozen validation.
- Filters, vertical group comparisons, expandable evidence, timelines, direct links and CSV exports.
- Public GitHub Pages dashboard, with the source repository private and only dist published.

## Analytical contracts

- Preserve one row per order. Aggregate items and select reviews before joining.
- Delivery eligibility and calendar-date lateness are defined in [metric definitions](docs/metric_definitions.md).
- Keep independent eligibility for durations, review timing and weights; disclose exclusions and missing values.
- Use single-seller orders for seller attribution and single-category orders for category comparisons.
- Rank priority groups by observed late count; show minimum volume, uncertainty and external peer populations.
- Freeze 2017 seller priorities using outcomes before 1 February 2018, then evaluate February–June 2018 against a prior-volume baseline. January is a maturation gap.
- Make no causal, responsibility, savings, lost-revenue or prediction claims.

## Reproducible workflow

1. Acquire immutable raw inputs locally and verify source checksums.
2. Audit keys, missingness, chronology and joins; create order-grain SQL facts.
3. Export monthly runtime data and separate SQL reference fixtures for tests.
4. Run Python reconciliation/boundary checks and JavaScript parity/routing/rendering suites.
5. Verify changed interface flows in a browser; update concise documentation and push verified milestones.
6. GitHub Actions checks the committed dashboard and publishes only dist.

## Acceptance criteria

- One rebuild command reproduces the model, analytical outputs and test references.
- Counts and monetary totals reconcile after joins; meaningful timestamp/attribution boundaries pass.
- Displayed metrics have traceable definitions, denominators and appropriate caveats.
- Filters, navigation, reload/Back, timelines, empty states and CSV exports work with actual data.
- Changed desktop/mobile views remain readable without page overflow.
- The public website loads; source privacy, attribution and licensing are preserved.
- The README, case study, demo guide, definitions and verification notes match the current implementation.

## Repository conventions

Keep runtime artifacts in dist, preparation in scripts, analytical SQL in sql and regression code/fixtures in tests. Keep only current documentation and one dashboard preview. Raw inputs, local database, caches, credentials and local archives are ignored. Older iterations remain recoverable in Git history.

Excluded: live tracking, login, carrier rankings, machine-learning prediction, unrelated datasets and unsupported business-benefit claims.

Latest refinement: all qualifying states, sellers and categories can be compared together in shared-scale charts; exact counts and uncertainty are retained.

Comparison refinement: count sliders default to 15 qualifying groups (or the available count when fewer). Columns compact within the container; the scale remains fixed across count changes. Chart horizontal scrolling removed. JavaScript suites passed; browser verified 2 and 26 state bars and no chart overflow at the narrow viewport.

Structured comparison workspace: shared search, 15-group slider, late-rate/late-count measure and metric/volume/name sorting on Sellers, Geography and Products. One primary chart leads; supporting analyses are collapsed. Exact evidence and scope remain available. Regression checks cover search, no results, sorting, count bounds and unchanged SQL/UI parity.

Project-wide structure review: all ten routes checked; full rebuild passed 20 Python tests and three JavaScript suites. All state/seller/category axis names are retained at maximum count. Larger selections continue in named rows on an identical scale, replacing numeric-rank axes. Focal-dimension scope is visible beside the primary chart. See docs/verification.md for review boundaries.
