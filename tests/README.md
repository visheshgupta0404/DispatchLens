# Verification

Run the full suite with python scripts/rebuild.py. Python validation runs 20 boundary/reconciliation checks. JavaScript parity checks shared analytical functions against SQL for category filters, peers, freight, severity and reviews. Route checks cover direct links, invalid filters, late-only evidence, immutable in-flight filters, stale responses, request deduplication and schema/retry behavior.

Individual commands: python scripts/validate.py; node tests/test_js_parity.cjs; node tests/test_routes.cjs. Browser evidence: docs/verification.md.

The presentation layer adds node tests/test_visuals.cjs, included in the rebuild command. It renders all primary views, checks empty/zero states, unique IDs and seller labels, invalid chart widths, honest geographic action scope and expandable identifiers. Browser checks provide layout/interaction evidence beyond these rendering checks.
