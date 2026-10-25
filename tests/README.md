# Verification

`python scripts/validate.py` runs 15 meaningful SQL boundary and reconciliation tests. `node tests/test_js_parity.cjs` verifies the actual UI aggregation logic against SQL filter references and checks peer behavior under seller filtering. Source data is required for database tests; the JavaScript check uses committed derived artifacts. Browser interaction evidence is documented in docs/verification.md.
