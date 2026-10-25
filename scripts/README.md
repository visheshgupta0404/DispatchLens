# Scripts

Run `python scripts/rebuild.py` from the project root. It acquires missing official sources, verifies checksums, builds SQLite, exports analytical data, runs Python boundary/reconciliation tests, JavaScript/SQL parity checks and route/loading regressions. `python scripts/validate.py` runs Python verification alone; `node tests/test_js_parity.cjs` checks browser aggregation logic. Serving requires only `python -m http.server 8765 --directory dist`.
