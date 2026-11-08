# DispatchLens progress

## Current delivery

The 9 November 2026 portfolio review pinned acquisition to the committed checksums, added recovery for partially missing inputs, and checks consumed inputs before replacing the local database. The README now separates the public demo, local quick start and full rebuild. The interview guide contains résumé bullets, a timed demo and SQL references.

Live dashboard: https://visheshgupta0404.github.io/DispatchLens/

The public portfolio dashboard is implemented and the source repository remains private. Completed work includes official source acquisition/audit, order-grain SQL model, findings, frozen later-period validation, ten focused interface routes, vertical comparisons, evidence timelines, CSV exports and GitHub Pages deployment.

## Verified analytical baseline

January 2017–June 2018: 86,288 orders, 83,696 eligible, 5,930 late (7.09%), seven-day median lateness. Selected late-order review timing is explicitly qualified. Frozen seller priorities cover 12.6% of later late orders versus 9.7% for prior-volume selection.

## Quality and presentation

20 Python tests and three JavaScript suites cover grain, amounts, chronology, privacy, cutoff visibility, SQL/UI parity, loading/routing and visual rendering. Browser evidence includes all ten routes, responsive layouts, filters, reload/Back, known timelines and downloaded CSV reconciliation. Public deployment was verified in Actions run 40276552547. See [verification](verification.md).

## Repository cleanup — 26 October 2026

Consolidating historical progress notes and showcase guides; retaining core preparation, SQL, runtime files, tests and analytical evidence. Moving SQL reference JSON to tests/fixtures so it is not published. Retaining one current preview in docs/images. Obsolete screenshots, research utilities, unused Vercel configuration and redundant folder READMEs are removed from tracking; earlier versions remain in Git history and a local ignored archive. Expanded .gitignore and added consistent text line endings.

Cleanup rebuild passed 20 Python tests and all three JavaScript suites. Documentation links, fixture relocation, runtime file allowlist and ignore rules passed checks. No analytical outputs or runtime interface code changed. Pages redeployment succeeded in run 40278367855. The live overview and filtered product example remain correct. Public test-reference URLs now return 404; runtime resources return 200. Repository privacy was reconfirmed. Tracked files reduced from 120 to 78, with one current preview image.

## Interface correction and service review — 26 October 2026

Corrected the rejected multi-row/rank-axis approaches: each comparison workspace contains exactly one chart at every count, defaulting to 15 groups. Columns and named axis labels compact within the same plot. Names are never converted into rank numbers. Pointer, touch and keyboard focus update a readable evidence strip; large selections remain inherently dense. Accent-insensitive search supports names such as Sao Paulo.

Reviewed all ten routes at a narrow viewport without document overflow or captured console warnings/errors. Browser checks at maximum counts confirmed one chart and equal bar/name counts for 362 sellers, 56 categories and 26 states, without chart overflow. Keyboard inspection and accent-insensitive search passed. All 20 Python tests and three JavaScript suites passed; regression checks require one SVG and a name for every selected group. No analytical definitions or source records changed. Documentation now reflects the actual single-chart interaction.

Final release review — 26 October 2026: visually inspected all ten public routes. Verified the live HTML, JavaScript, CSS and metadata match the committed d0691bc release after newline normalization; Actions run 40322357618 succeeded. Removed the native heading outline after programmatic route focus; keyboard control indicators remain visible. Repository remains private; local HEAD and origin/main were synchronized before this final presentation fix. Final presentation fix 32aa41c deployed successfully in Actions run 40323793832. Public HTML/CSS/JavaScript/metadata match the committed release; monthly data and license return 200, while test fixtures and root README return 404. The final live browser check confirmed the current interface.
