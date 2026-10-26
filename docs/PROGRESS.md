# DispatchLens progress

## Current delivery

Live dashboard: https://visheshgupta0404.github.io/DispatchLens/

The public portfolio dashboard is implemented and the source repository remains private. Completed work includes official source acquisition/audit, order-grain SQL model, findings, frozen later-period validation, ten focused interface routes, vertical comparisons, evidence timelines, CSV exports and GitHub Pages deployment.

## Verified analytical baseline

January 2017–June 2018: 86,288 orders, 83,696 eligible, 5,930 late (7.09%), seven-day median lateness. Selected late-order review timing is explicitly qualified. Frozen seller priorities cover 12.6% of later late orders versus 9.7% for prior-volume selection.

## Quality and presentation

20 Python tests and three JavaScript suites cover grain, amounts, chronology, privacy, cutoff visibility, SQL/UI parity, loading/routing and visual rendering. Browser evidence includes all ten routes, responsive layouts, filters, reload/Back, known timelines and downloaded CSV reconciliation. Public deployment was verified in Actions run 40276552547. See [verification](verification.md).

## Repository cleanup — 26 October 2026

Consolidating historical progress notes and showcase guides; retaining core preparation, SQL, runtime files, tests and analytical evidence. Moving SQL reference JSON to tests/fixtures so it is not published. Retaining one current preview in docs/images. Obsolete screenshots, research utilities, unused Vercel configuration and redundant folder READMEs are removed from tracking; earlier versions remain in Git history and a local ignored archive. Expanded .gitignore and added consistent text line endings.

Cleanup rebuild passed 20 Python tests and all three JavaScript suites. Documentation links, fixture relocation, runtime file allowlist and ignore rules passed checks. No analytical outputs or runtime interface code changed. Pages redeployment succeeded in run 40278367855. The live overview and filtered product example remain correct. Public test-reference URLs now return 404; runtime resources return 200. Repository privacy was reconfirmed. Tracked files reduced from 120 to 78, with one current preview image.

## All-group comparisons — 26 October 2026
Added leading side-by-side charts for every qualifying state, seller and category, sorted by observed late rate. The focal dimension filter is cleared explicitly; other filters remain applied. Single-seller/category attribution and the selected minimum are preserved. Exact counts and Wilson intervals remain available. All three JavaScript suites passed, including group completeness under a state filter. Local geography browser check showed 26 qualifying states with readable scrolling columns.

Comparison refinement: count sliders default to 15 qualifying groups (or the available count when fewer). Columns compact within the container; the scale remains fixed across count changes. Chart horizontal scrolling removed. JavaScript suites passed; browser verified 2 and 26 state bars and no chart overflow at the narrow viewport.

Structured comparison workspace: shared search, 15-group slider, late-rate/late-count measure and metric/volume/name sorting on Sellers, Geography and Products. One primary chart leads; supporting analyses are collapsed. Exact evidence and scope remain available. Regression checks cover search, no results, sorting, count bounds and unchanged SQL/UI parity.

Verification: all three JavaScript suites passed. Browser checks confirmed state search and empty results, count/volume sorting, all 26 states, all 362 qualifying sellers without chart overflow, product search (bed bath table: 648/8,025, 8.1%), accessible keyboard slider operation and expandable freight context. No captured console warnings/errors. Narrow viewport document and chart widths reconciled without overflow.

Project-wide structure review: all ten routes checked; full rebuild passed 20 Python tests and three JavaScript suites. All state/seller/category axis names are retained at maximum count. Larger selections continue in named rows on an identical scale, replacing numeric-rank axes. Focal-dimension scope is visible beside the primary chart. See docs/verification.md for review boundaries.
