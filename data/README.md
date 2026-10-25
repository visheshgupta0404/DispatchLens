# Data handling

- `raw/`: official Olist version-2 archive and immutable extracted CSVs, excluded from Git.
- `processed/`: generated SQLite database and local intermediate files, excluded from Git.
- Provenance, retrieval date, license, sizes and SHA-256 checksums: `docs/source_manifest.json`.
- Seven source tables are analysed; payments and geolocation remain outside the model.
- Rebuild verifies source checksums before ingestion. Raw inputs are never committed or deployed.
- Adapted monthly order facts are in `dist/data/` under the source CC BY-NC-SA 4.0 license, with attribution and change notice in `dist/data/LICENSE.md`.
