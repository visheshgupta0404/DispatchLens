# DispatchLens progress

## 2026-10-25 — acquisition and audit

Official Olist version 2 acquired without credentials. Source archive and extracted files remain ignored and unchanged; docs/source_manifest.json records provenance, license, sizes and SHA-256 hashes. Seven in-scope tables ingested; payments and geolocation excluded from analysis.

Unique-key checks passed for declared grains. All five tested foreign-key relationships have zero orphans. Found 1,359 handoffs before approval and 23 deliveries before handoff; duration eligibility excludes the affected intervals independently from delivery-date eligibility. Full missingness and coverage are in audit.json and data_quality_report.md.

SQL order facts and deterministic review selection are implemented. Investigation, temporal validation, interface, boundary checks and hosting remain in progress. No hosting verification is claimed.
