# Demo and interview guide

Live dashboard: https://visheshgupta0404.github.io/DispatchLens/

## Two résumé bullets

- Built a Python, SQLite and JavaScript delivery investigation dashboard using 99,441 historical Olist orders, with checksum-verified inputs and reconciliation of order counts and merchandise totals.
- Found 5,930 late deliveries among 83,696 eligible orders (7.09%) in the default cohort and linked dashboard findings to filtered order timelines and CSV evidence.

## 60-second introduction

I built DispatchLens to help an operations team decide which delivery delays to investigate and find the orders behind them. I started with 99,441 historical Olist orders and built a Python and SQLite pipeline that verifies source files, aggregates items and keeps one row per order. In the default January 2017 through June 2018 cohort, 5,930 of 83,696 eligible completed orders missed the promised date. The dashboard lets me narrow that result by month, destination or product, inspect individual delivery timelines and export the evidence. I also froze an earlier seller priority list and compared its coverage of later late orders against a prior-volume baseline. The result is a workflow an analyst can use to identify where to investigate and what further evidence to collect.

## Three-minute live demo

1. **0:00–0:40 — Summary.** Show 5,930 late deliveries out of 83,696 eligible orders and seven days of median lateness. Explain the 2,592 exclusions from the 86,288-order cohort.
2. **0:40–1:35 — Narrow the finding.** Click **Explore that month** for March 2018. Show 1,328 late out of 7,003 eligible. Open **Products & freight**, filter to São Paulo and bed bath table, and expand **Supporting analysis and peer comparisons**. The filtered result is 27 late out of 294 eligible from 300 orders.
3. **1:35–2:25 — Open the evidence.** Click **See affected orders**, open a delivery timeline, and compare promised and actual delivery. Export the matching CSV. It contains all 27 rows across three pages.
4. **2:25–3:00 — Explain validation.** Open Validation and compare the 12.6% later late-order coverage of the ten selected sellers against the 9.7% volume baseline. Close with a proposal to inspect carrier and process records for those groups.

## Five questions to rehearse

1. **Why one row per order?** Promised and delivered dates belong to the order. I aggregate 112,650 item rows before joining and select one review per order. Tests reconcile order counts and merchandise amounts. [Order facts SQL](../sql/03_order_facts.sql)
2. **How do you define late and eligible?** A completed order needs usable purchase, promise and delivery dates. An order is late when its delivery calendar date is after its promise date. Stage durations have their own eligibility. [Metric definitions](metric_definitions.md)
3. **How do you compare sellers fairly?** I show late counts for investigation volume alongside rates, sample sizes and Wilson intervals. The same-destination peer group contains eligible single-seller orders from other sellers under the remaining filters. [Peer SQL](../sql/07_peer_comparisons.sql)
4. **How did you handle leakage?** I selected priorities from 2017 purchases using outcomes available before February 2018, then evaluated February through June against a same-size prior-volume baseline. Available status history limits reconstruction of the cutoff. [Validation SQL](../sql/05_temporal_validation.sql)
5. **Why split reviews by timing?** Of 5,793 selected reviews on late orders, 4,165 predated delivery. The on/after-delivery subset shows 20.2% versus 9.4% low scores across late and on-time orders. It describes a different reviewed population. [Review SQL](../sql/10_review_experience.sql)

## Extended five-minute demo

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

## Interview questions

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

### A practical recommendation to defend

Start with sufficiently supported groups that contribute many observed late orders, check their same-destination peer rates, then inspect approval/handoff/delivery timelines and promise lead times. Request carrier identities and operational process evidence before assigning responsibility. Test a specific proposed intervention separately; the current analysis does not measure its benefit.

### Why use Brazilian data for an Indian internship portfolio?

I chose Olist because it supports the operational question I wanted to investigate: delivery delays. It includes purchase, promised delivery, actual delivery and handoff timestamps, alongside items, sellers and reviews. That lets me demonstrate SQL joins, metric eligibility, data-quality checks and later-period validation using real records.

The investigation workflow is relevant to Indian e-commerce, but the Brazilian delay rates, geography and customer patterns are not findings about India. For an Indian company, I would apply the workflow to its own data and validate local definitions and results.

Do not claim that suitable Indian datasets do not exist or that an exhaustive comparison was performed. Dataset selection here is justified by verified fitness for the analytical question, not a claim that Olist is universally better.

### What did the final context refinement add?

The delivery journey explains the recorded milestones without adding stage medians together. Fixed purchase-to-promise bands reveal differences in late rates, but destination/product/time mix can explain those differences; the chart is not evidence that extending promises would improve service. Priority briefs turn severity and stage evidence into a proposed investigation, with interval coverage and requests for carrier/service evidence before assigning responsibility. All added metrics reuse the audited source and have SQL/boundary checks.
