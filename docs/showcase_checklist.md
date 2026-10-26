# Showcase release checklist

Release review: 26 October 2026. Status: complete for the agreed local portfolio scope. The user subsequently authorised GitHub Pages; hosted verification is complete. This checklist records verification, not a guarantee of zero defects or production readiness.

| Gate | Result | Evidence |
| --- | --- | --- |
| Source and provenance | Passed | Official v2 manifest, file checksums, attribution and adapted-data license |
| Reproducible pipeline | Passed | Full `python scripts/rebuild.py` run on release date |
| Analytical correctness | Passed | 20 Python tests and JavaScript/SQL parity suite |
| Routing and loading | Passed | Route suite including push/replace history, stale responses, deduplication and retries |
| Chart rendering | Passed | All primary routes, empty/zero populations, IDs and bounded chart widths |
| Desktop pages | Passed | All ten routes: title, active navigation, populated content, unique IDs and no page overflow |
| Mobile pages | Passed | All ten routes at 390×844; document/client width 375/375; menu closes on selection |
| Tablet check | Passed for checked flow | Customer experience at 900×900, with detailed evidence expanded and no page overflow |
| Investigation workflow | Passed | Queue → 50 late orders → reload → export → Back to queue; CSV IDs match SQL |
| Product example | Passed | March 2018/São Paulo/bed bath table: 300 orders, 294 eligible, 27 late; CSV matches SQL |
| Order timeline | Passed | Known order has six-day lateness, R$86.90 merchandise and R$16.24 freight |
| Boundary UI states | Passed | Empty search/cohort, invalid range, pagination, reset and peak-month Back navigation |
| Keyboard navigation | Checked flow passed | Skip link focuses main content without changing route/filter URL; route transitions focus heading |
| Browser error log | Clear in checked flow | No captured warnings/errors in the final browser checks |
| Portfolio handoff | Complete | Current screenshots, README, case study, demo walkthrough and interview guide |
| Hosting | Verified | https://visheshgupta0404.github.io/DispatchLens/; GitHub Actions success and public browser checks |

## Showcase materials

- [Case study](case_study.md): question, method, findings, proposals and limitations.
- [Demo walkthrough](demo_walkthrough.md): five-minute narrative and optional filtered examples.
- [Interview guide](interview_guide.md): defensible explanations and resume bullet.
- [Current screenshot index](screenshots/release/README.md): screenshots from this release.
- [Verification history](verification.md): calculations and browser evidence.

## Remaining limitations

Historical Brazilian data does not establish Indian delivery performance. Missing carrier identities, incomplete status history and undocumented extraction time constrain interpretation. Review timing/selection, category mix and seasonality affect comparisons. Broad filters transfer roughly 32 MB. Browser checks cover the documented local environment, not every browser, device or assistive technology. No causal, savings, real-time monitoring or production-service claim is supported.

Before an interview, the owner should rehearse the walkthrough and explain the SQL personally. That preparation is separate from implementation completion. No additional feature, dataset or hosting is required for this local showcase release.

## Final context refinement, 26 October 2026

Delivery journey, fixed promise-window comparisons and expandable priority briefs were added after the initial release checklist. Full rebuild passed again. Promise-band counts/rates match SQL for default, filtered, Unknown-category and empty scopes; integer boundaries, invalid values and empty denominators have checks. The default brief matches SQL (27/50 severe, median lateness 9.5, pre 3.8/post 29.3 elapsed days). Changed pages and expanded brief were checked on desktop/mobile without page overflow; late-order drill-through and empty-cohort behavior remain correct. No captured browser warnings/errors in this flow. The overview and fixed validation remain unchanged.

## Public hosting verification

User authorised GitHub Pages on 26 October 2026. First deployment succeeded in run 40276030786. Public root/assets/data/license returned 200, all ten routes loaded, filtered example and timeline matched, and downloaded order IDs reconciled to SQL. Repository remains private; only dist is the publishing artifact. See [deployment notes](deployment.md).
