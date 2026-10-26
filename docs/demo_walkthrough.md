# Five-minute demo walkthrough

Start the local server from the repository root: `python -m http.server 8765 --bind 127.0.0.1 --directory dist`. Open http://127.0.0.1:8765/#overview. Use the existing server if it is already running. Reset filters and close the filter panel before presenting; do not rebuild during the demo. On mobile, open **Browse pages** to navigate.

For the hosted demo, open https://visheshgupta0404.github.io/DispatchLens/. Local serving remains optional.

First, open **Filter this analysis** whenever changing filters. Exact tables and IDs are available under expandable evidence.

1. Open Summary with January 2017-June 2018, all states/sellers/categories. Start with 5,930/83,696 late (7.09%), seven-day median lateness and 2,737 late orders over seven days. Explain exclusions.
2. Open the highest-month insight. March 2018 has 1,328/7,003 late (19.0%). Delay stages separates approval delay, approval-to-handoff and handoff-to-delivery. This does not assign responsibility.
3. Open Products & freight, keep March 2018, choose São Paulo and bed bath table, then Apply filters. Expect 27 late/294 eligible from 300 orders. Export category CSV and See affected orders. The 27 late records appear as dated cards on three pages (12/12/3); filters survive reload. Browser Back returns to the product comparison.
4. Reset, open Order evidence and search 172fec73f3614b511c8ae819916ae54a. View the timeline: promised 16 March, delivered 22 March 2018, six days late. Inspect merchandise/freight/weight and the review answered before delivery. Export evidence as needed.
5. Open Customer experience. Show the original 64.2% vs 9.5% low-score comparison and the on/after-delivery 20.2% vs 9.4% subset. Explain that 4,165/5,793 late-order reviews predate delivery; these are different reviewed populations, not causal estimates.
6. Open Sellers/Geography or Queue to review observed volume, Wilson intervals and external peers. Explain that minimum 50 is a disclosed project policy.
7. Open Validation separately: fixed 2017 selection, February-June 2018 evaluation, 12.6% late coverage versus 9.7% for volume ranking. Quality shows independent timestamp exceptions and coverage.

Close with an investigation proposal, not a fault or savings claim. Source code and SQL remain private; the dashboard is publicly hosted through GitHub Pages.

Explain a chart before opening its detailed table: its scale, denominator and operational question. Seller references are display labels rather than actual company names.

## A shorter priority-led version

For a five-minute recruiter walkthrough, spend about 45 seconds on Summary, 45 seconds on the March delay stages, one minute on Priority queue and an order timeline, one minute on Customer experience, and 90 seconds on Validation and quality. Keep the detailed product example for questions.

The default first queue card is Seller 0367 to Rio de Janeiro: 50 late / 207 eligible (24.2%), with external same-destination peers. Export the queue, select See affected orders, and show the 50 late records. Minimum 50 is a disclosed volume policy. These display aliases are not invented company names.

Close with: “The project demonstrates a reproducible investigation workflow, from audited source data and SQL definitions to priority groups and individual order evidence. The next operational step would be collecting carrier and process evidence; the current data does not establish causes or financial savings.”

Use https://visheshgupta0404.github.io/DispatchLens/ as the public link; localhost remains local-only. A recording is an optional way to share the walkthrough; no recording has been produced as part of this release.

Optional final refinements: use the delivery journey to explain purchase, approval, carrier handoff and delivery; the promised date is a separate benchmark. The promise-window chart below compares late rates, not the causal effect of giving longer promises. In Priority queue, expand Investigation brief to explain severity, independently eligible stage medians and the proposed next investigation before opening orders.
