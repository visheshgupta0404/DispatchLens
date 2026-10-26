# Interview guide

## A concise explanation

I built DispatchLens to help an operations manager decide which historical delivery problems to investigate. I acquired the official Olist source, audited it, created an order-grain SQLite model, tested the metrics, evaluated priorities on later cohorts and built a static evidence workspace. The main analysis found a 7.09% late rate among 83,696 eligible completed orders. The result is descriptive, not a claim that any seller caused the delay.

## Decisions to defend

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

## Defensible resume bullet

Built a reproducible Python/SQLite delivery-investigation workspace using 99,441 Olist orders, with order-grain reconciliation, independent timestamp eligibility, later-period priority validation and a focused web interface with order evidence and CSV exports.

Use the project walkthrough live and inspect sql/03_order_facts.sql when discussing joins and metric logic. Avoid claiming revenue savings, prediction accuracy, live monitoring or causal root causes.

## A practical recommendation to defend

Start with sufficiently supported groups that contribute many observed late orders, check their same-destination peer rates, then inspect approval/handoff/delivery timelines and promise lead times. Request carrier identities and operational process evidence before assigning responsibility. Test a specific proposed intervention separately; the current analysis does not measure its benefit.

## A thirty-second introduction

DispatchLens is a historical delivery-investigation project using 99,441 Olist orders. I used Python and SQL to audit the source, preserve order grain and define eligible delivery comparisons, then built a chart-led workspace that links priority groups to individual order evidence. The default analysis shows 7.09% late deliveries. A key refinement was discovering that most selected reviews on late orders were answered before delivery, which changed how I presented the satisfaction comparison.

## Questions to practise before presenting

1. Show how a direct item join could inflate an order-level KPI and how the model prevents it.
2. Explain why missing handoff timing does not necessarily exclude an order from late-rate calculation.
3. Distinguish a high late count from a high late rate and explain the peer denominator.
4. Describe why the review-timing subset changes the population rather than correcting causality.
5. Trace which outcomes were visible at the frozen cutoff and explain the volume baseline.
6. Describe how you would adapt the definitions to an Indian employer's actual order and shipment data.

Use the [case study](case_study.md), [demo guide](demo_walkthrough.md) and [release checklist](showcase_checklist.md) for evidence. The public portfolio dashboard is available through GitHub Pages. Production-service monitoring and broad browser/accessibility certification remain outside its claims.


**What improved during refinement?** Main findings now lead into focused routes. Freight/product/timestamp fields are used more fully, blank categories are normalised and tests cover the wiring as well as formulas: late-only evidence, category peers, direct links, stale responses and retries. Additional data is evaluated for operational usefulness rather than volume alone.


## Why use Brazilian data for an Indian internship portfolio?

I chose Olist because it supports the operational question I wanted to investigate: delivery delays. It includes purchase, promised delivery, actual delivery and handoff timestamps, alongside items, sellers and reviews. That lets me demonstrate SQL joins, metric eligibility, data-quality checks and later-period validation using real records.

The investigation workflow is relevant to Indian e-commerce, but the Brazilian delay rates, geography and customer patterns are not findings about India. For an Indian company, I would apply the workflow to its own data and validate local definitions and results.

Do not claim that suitable Indian datasets do not exist or that an exhaustive comparison was performed. Dataset selection here is justified by verified fitness for the analytical question, not a claim that Olist is universally better.

## What did the final context refinement add?

The delivery journey explains the recorded milestones without adding stage medians together. Fixed purchase-to-promise bands reveal differences in late rates, but destination/product/time mix can explain those differences; the chart is not evidence that extending promises would improve service. Priority briefs turn severity and stage evidence into a proposed investigation, with interval coverage and requests for carrier/service evidence before assigning responsibility. All added metrics reuse the audited source and have SQL/boundary checks.
