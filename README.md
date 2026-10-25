# DispatchLens

An e-commerce delivery delay investigation tool that helps an operations team decide which recurring problems to investigate first, with supporting order-level evidence.

**Status:** project foundation and analysis design. The dataset has not yet been acquired or audited. The application has not been implemented, and no analytical findings are claimed.

## Intended workflow

1. Review delivery performance for a historical period.
2. Investigate delay patterns before and after carrier handoff.
3. Compare sufficiently supported seller and geographic segments.
4. Inspect the affected orders and export an investigation list.
5. Check data quality, metric definitions and later-period validation.

## Planned stack

Python for reproducible preparation, SQLite and SQL for analysis, and HTML/CSS/JavaScript for the web interface. The interface will use generated analytical data rather than join raw tables in the browser.

## Repository structure

| Path | Purpose |
| --- | --- |
| `PROJECT_PLAN.md` | Scope, metric contract, analysis rules and acceptance criteria |
| `data/` | Data handling rules; original downloads and local database are ignored |
| `scripts/` | Acquisition, database build, exports and verification |
| `sql/` | Data model, quality checks, analysis and temporal validation |
| `docs/` | Decisions, progress, findings and interview documentation |
| `tests/` | Meaningful checks for metric and data-model edge cases |
| `dist/` | Future deployable web interface and permitted generated artifacts |

## Data source and boundaries

Planned source: [Olist Brazilian E-Commerce Public Dataset](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce). Attribution, checksums and applicable redistribution conditions will be documented during acquisition.

This is a historical investigation project. Observed associations cannot establish seller or carrier fault, financial savings or the effectiveness of a proposed intervention. Multi-item and multi-seller orders require explicit handling to avoid double-counting and unsupported attribution.

## Development

The canonical checkout is `C:\Projects\DispatchLens`. No application run command exists yet. Follow [the project plan](PROJECT_PLAN.md) for the implementation sequence and [the progress log](docs/PROGRESS.md) for current status.

Keep raw data, credentials, local databases and temporary artifacts out of Git. Commit and push verified milestones to the private repository. Update documentation with implementation changes and disclose incomplete verification.
