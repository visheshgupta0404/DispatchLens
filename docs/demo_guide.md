# Demo and interview guide

Live dashboard: https://visheshgupta0404.github.io/DispatchLens/

## Five-minute demo

Start the local server from the repository root: `python -m http.server 8765 --bind 127.0.0.1 --directory dist`. Open http://127.0.0.1:8765/#overview. Use the existing server if it is already running. Reset filters and close the filter panel before presenting; do not rebuild during the demo. On mobile, open **Browse pages** to navigate.

For the hosted demo, open https://visheshgupta0404.github.io/DispatchLens/. Local serving remains optional.

First, open **Filter this analysis** whenever changing filters. Exact tables and IDs are available under expandable evidence.

1. Open Summary with January 2017-June 2018, all states/sellers/categories. Start with 5,930/83,696 late (7.09%), seven-day median lateness and 2,737 late orders over seven days. Explain exclusions.
2. Open the highest-month insight. March 2018 has 1,328/7,003 late (19.0%). Delay stages separates approval delay, approval-to-handoff and handoff-to-delivery. This does not assign responsibility.
3. Open Products & freight, keep March 2018, choose São Paulo and bed bath table, then Apply filters. Expect 27 late/294 eligible from 300 orders. Expand Supporting analysis and peer comparisons to export category CSV or select See affected orders. The 27 late records appear as dated cards on three pages (12/12/3); filters survive reload. Browser Back returns to the product comparison.
4. Reset, open Order evidence and search 172fec73f3614b511c8ae819916ae54a. View the timeline: promised 16 March, delivered 22 March 2018, six days late. Inspect merchandise/freight/weight and the review answered before delivery. Export evidence as needed.
5. Open Customer experience. Show the original 64.2% vs 9.5% low-score comparison and the on/after-delivery 20.2% vs 9.4% subset. Explain that 4,165/5,793 late-order reviews predate delivery; these are different reviewed populations, not causal estimates.
6. Open Sellers/Geography: use Show top, Measure and Sort to compare groups in one chart. Hover or keyboard-focus a bar for readable detail; use fewer groups for closer inspection. Expand supporting analysis to review external peers, or use Queue to inspect priorities and Wilson intervals. Explain that minimum 50 is a disclosed project policy.
7. Open Validation separately: fixed 2017 selection, February-June 2018 evaluation, 12.6% late coverage versus 9.7% for volume ranking. Quality shows independent timestamp exceptions and coverage.

Close with an investigation proposal, not a fault or savings claim. Source code and SQL remain private; the dashboard is publicly hosted through GitHub Pages.

Explain a chart before opening its detailed table: its scale, denominator and operational question. Seller references are display labels rather than actual company names.

### A shorter priority-led version

For a five-minute recruiter walkthrough, spend about 45 seconds on Summary, 45 seconds on the March delay stages, one minute on Priority queue and an order timeline, one minute on Customer experience, and 90 seconds on Validation and quality. Keep the detailed product example for questions.

The default first queue card is Seller 0367 to Rio de Janeiro: 50 late / 207 eligible (24.2%), with external same-destination peers. Export the queue, select See affected orders, and show the 50 late records. Minimum 50 is a disclosed volume policy. These display aliases are not invented company names.

Close with: “The project demonstrates a reproducible investigation workflow, from audited source data and SQL definitions to priority groups and individual order evidence. The next operational step would be collecting carrier and process evidence; the current data does not establish causes or financial savings.”

Use https://visheshgupta0404.github.io/DispatchLens/ as the public link; localhost remains local-only. A recording is an optional way to share the walkthrough; no recording has been produced as part of this release.

Optional final refinements: use the delivery journey to explain purchase, approval, carrier handoff and delivery; the promised date is a separate benchmark. The promise-window chart below compares late rates, not the causal effect of giving longer promises. In Priority queue, expand Investigation brief to explain severity, independently eligible stage medians and the proposed next investigation before opening orders.

## Interview questions

### A concise explanation

I built DispatchLens to help an operations manager decide which historical delivery problems to investigate. I acquired the official Olist source, audited it, created an order-grain SQLite model, tested the metrics, evaluated priorities on later cohorts and built a static evidence workspace. The main analysis found a 7.09% late rate among 83,696 eligible completed orders. The result is descriptive, not a claim that any seller caused the delay.

### Decisions to defend

**Why order grain?** Delivery dates are order-level, but items have 112,650 rows against 99,441 orders. Directly joining items into KPI queries would overweight multi-item orders. I aggregate items to order_id first and reconcile both order counts and integer-cent merchandise totals after joins.

**Why separate eligibility?** There are 1,359 handoffs before approval and 23 deliveries before handoff. A bad handoff interval need not invalidate a valid promise-versus-delivery comparison. Tests explicitly preserve late-rate eligibility when handoff is missing or reversed.

**How is late defined?** Compare calendar dates: delivery late on the promised day still counts as on time. A next-day midnight delivery counts one day late. Source timezone is undocumented, so I avoid an invented conversion.

**Why exclude multi-seller orders from seller comparisons?** The handoff and delivery timestamps cannot identify which seller's shipment was delayed. I keep those orders in overall metrics but disclose their exclusion from seller attribution.

**Why rank by late counts?** It makes problem volume transparent. Rates, denominators, Wilson intervals and same-destination peer differences supply context. A high count need not mean an unusually bad rate. I avoided an unexplained weighted score.

**How did you avoid future leakage?** I froze 2017 seller priorities using deliveries before 1 February 2018, then evaluated February–June 2018. Reviews do not affect selection. January is a maturation gap. I compare against a same-size prior-volume baseline and disclose orders unresolved at cutoff. Current statuses mean this is retrospective evaluation, not perfect production replay.

**Did it persist?** The late-count top ten covered 12.6% of later single-seller late orders versus 9.7% for volume ranking. Seven sellers overlap; all ten priorities have at least 50 later eligible orders. This indicates some later concentration, not proven intervention effectiveness or a statistically established uplift over baseline.

**What does the review association establish?** Low scores were more frequent among all reviewed late orders (64.2% versus 9.5%). Refinement revealed that 4,165 / 5,793 selected reviews on late orders predate delivery. Surveys can be issued when the promise date is due. On/after-delivery answers give 20.2% versus 9.4%; this is a different selected population, not a causal correction. Showing both avoids calling every score a completed-delivery satisfaction measure.

**Why a static app?** It keeps SQL and the rebuild inspectable and avoids an API without an operational need. Month files bound individual requests. Broad filters still load tens of megabytes; a larger production dataset would justify server-side queries or pre-aggregates plus sharded evidence. This is a disclosed tradeoff.

**What would you need to establish causes?** Carrier identities, per-item shipment milestones, detailed service promises, operational context and a designed intervention/evaluation. The current source cannot support carrier rankings or responsibility assignment.

### Defensible resume bullet

Built a reproducible Python/SQLite delivery-investigation workspace using 99,441 Olist orders, with order-grain reconciliation, independent timestamp eligibility, later-period priority validation and a focused web interface with order evidence and CSV exports.

Use the project walkthrough live and inspect sql/03_order_facts.sql when discussing joins and metric logic. Avoid claiming revenue savings, prediction accuracy, live monitoring or causal root causes.

### A practical recommendation to defend

Start with sufficiently supported groups that contribute many observed late orders, check their same-destination peer rates, then inspect approval/handoff/delivery timelines and promise lead times. Request carrier identities and operational process evidence before assigning responsibility. Test a specific proposed intervention separately; the current analysis does not measure its benefit.

### A thirty-second introduction

DispatchLens is a historical delivery-investigation project using 99,441 Olist orders. I used Python and SQL to audit the source, preserve order grain and define eligible delivery comparisons, then built a chart-led workspace that links priority groups to individual order evidence. The default analysis shows 7.09% late deliveries. A key refinement was discovering that most selected reviews on late orders were answered before delivery, which changed how I presented the satisfaction comparison.

### Questions to practise before presenting

1. Show how a direct item join could inflate an order-level KPI and how the model prevents it.
2. Explain why missing handoff timing does not necessarily exclude an order from late-rate calculation.
3. Distinguish a high late count from a high late rate and explain the peer denominator.
4. Describe why the review-timing subset changes the population rather than correcting causality.
5. Trace which outcomes were visible at the frozen cutoff and explain the volume baseline.
6. Describe how you would adapt the definitions to an Indian employer's actual order and shipment data.

Use the [case study](case_study.md), [demo guide](demo_guide.md) and [release checklist](verification.md) for evidence. The public portfolio dashboard is available through GitHub Pages. Production-service monitoring and broad browser/accessibility certification remain outside its claims.


**What improved during refinement?** Main findings now lead into focused routes. Freight/product/timestamp fields are used more fully, blank categories are normalised and tests cover the wiring as well as formulas: late-only evidence, category peers, direct links, stale responses and retries. Additional data is evaluated for operational usefulness rather than volume alone.


### Why use Brazilian data for an Indian internship portfolio?

I chose Olist because it supports the operational question I wanted to investigate: delivery delays. It includes purchase, promised delivery, actual delivery and handoff timestamps, alongside items, sellers and reviews. That lets me demonstrate SQL joins, metric eligibility, data-quality checks and later-period validation using real records.

The investigation workflow is relevant to Indian e-commerce, but the Brazilian delay rates, geography and customer patterns are not findings about India. For an Indian company, I would apply the workflow to its own data and validate local definitions and results.

Do not claim that suitable Indian datasets do not exist or that an exhaustive comparison was performed. Dataset selection here is justified by verified fitness for the analytical question, not a claim that Olist is universally better.

### What did the final context refinement add?

The delivery journey explains the recorded milestones without adding stage medians together. Fixed purchase-to-promise bands reveal differences in late rates, but destination/product/time mix can explain those differences; the chart is not evidence that extending promises would improve service. Priority briefs turn severity and stage evidence into a proposed investigation, with interval coverage and requests for carrier/service evidence before assigning responsibility. All added metrics reuse the audited source and have SQL/boundary checks.
