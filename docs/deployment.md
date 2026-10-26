# GitHub Pages deployment

Public website: https://visheshgupta0404.github.io/DispatchLens/

The user authorised public hosting on 26 October 2026. The source repository stays private. GitHub Pages publishes the dashboard, not the complete repository.

## Publishing

The workflow in .github/workflows/pages.yml runs on main changes to dist, tests or the workflow, and supports manual dispatch. It checks analytical SQL reference parity, routing/loading behavior and visual rendering, then uploads only dist and deploys to the github-pages environment. Documentation-only commits do not redeploy the site.

Raw CSVs, the local SQLite database, credentials and private project documentation and tests/fixtures are outside the artifact. The adapted data license and attribution are included. Relative asset/data paths and hash routes support the /DispatchLens/ project subpath and direct-link reloads.

## Verification

First successful run: https://github.com/visheshgupta0404/DispatchLens/actions/runs/40276030786

- Public root, app JavaScript, metadata, March 2018 data and license return HTTP 200.
- All ten routes load with the expected headings and populated views.
- Default summary: 5,930 late / 83,696 eligible orders.
- March 2018 / São Paulo / bed bath table: 300 orders, 294 eligible, 27 late.
- Queue drill-through retains filters after reload; 50 downloaded order IDs match SQL.
- Known order timeline shows six days late, R$86.90 merchandise and R$16.24 freight.
- Checked non-website paths return 404; repository metadata remains private.
- No captured browser warnings/errors in the checked hosted flow.

## Updates and recovery

Rebuild and verify locally when changing analytical data. Push reviewed dashboard changes to main; inspect the Pages workflow before claiming the update is live. To roll back a faulty release, revert the relevant change and push main, then verify the resulting deployment. GitHub's Pages settings can unpublish the website without changing repository visibility.

This is a historical portfolio dashboard, not a live shipment service. Static data volume and the documented analytical/source limitations still apply.

Final publishing workflow verification: run https://github.com/visheshgupta0404/DispatchLens/actions/runs/40276552547 succeeded for commit 5aba9c3 with no annotations. This run uses Node.js 24 compatible official action releases and Ubuntu 24.04. All five public scripts/styles match the source after Git line-ending normalization.

Repository cleanup deployment: [run 40278367855](https://github.com/visheshgupta0404/DispatchLens/actions/runs/40278367855) succeeded for commit 07ebd12. SQL test references now live under tests/fixtures and are not served by Pages. Runtime resources and the live filtered examples were verified after deployment.
