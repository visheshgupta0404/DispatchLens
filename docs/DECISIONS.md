# Decision log

## 2026-10-25: Focus on historical operational investigation

DispatchLens answers which recurring delivery issues warrant investigation. Live tracking and prediction are excluded because the source is historical and the portfolio goal is demonstrable analyst work.

## 2026-10-25: SQL-first analysis and a static interface

Python prepares the data, SQLite runs inspectable queries, and a static interface presents generated results. This keeps the analytical logic reviewable and avoids a separate API without a business need. Data export size and redistribution permission must be checked before deployment.

## 2026-10-25: Order grain and limited attribution

Delivery timestamps are order-level. Aggregate items before joining them to order facts. Restrict seller comparisons to single-seller orders, display exclusions, and describe duration differences as evidence for investigation rather than proof of fault.

## 2026-10-25: Private source repository

The user requested a private GitHub repository named DispatchLens with ongoing updates. Push verified milestones and keep documentation aligned with actual implementation. Publishing source or changing repository visibility requires explicit user instruction.

## 2026-10-25: Official acquisition and timestamp exceptions

Kaggle's official version-2 archive was accessible without authentication. CC BY-NC-SA 4.0 requires attribution, noncommercial use and ShareAlike for adapted data. Derived app records carry that license; the private repository remains private. Raw payments and coordinates are not used. UTF-8 BOM handling is necessary for the translation header.

Handoff-before-approval exceptions invalidate pre-handoff duration without invalidating usable delivery-date comparisons. Item amounts are converted to integer cents before aggregation. Exact review ordering ties use score/title/message as deterministic fallback after the planned timestamp/ID keys.

## 2026-10-25: Fixed retrospective validation policy

Use January–December 2017 exploration, freeze at 1 February 2018, and validate February–June 2018. January 2018 is a maturation gap. Top ten single-seller sellers with at least 50 eligible visible outcomes are ranked by late count, seller ID tie break. Compare with prior-volume top ten. No reviews influence selection. Treat 1 September 2018 as a nominal observation boundary rather than claiming a documented snapshot date; publish 30/60/90-day buffer sensitivity.

## 2026-10-25: Interface and peer population

Focal seller filters retain the same destination/period peer universe while excluding the focal seller. Otherwise selecting a seller would accidentally empty its peers. This behavior has a JavaScript regression test and an inspectable SQL reference. Queue ranking uses seller–destination segments; frozen validation uses seller-level segments, explicitly labelled as a separate fixed analysis. Neither is presented as the other's direct validation.

## 2026-10-25: Static export tradeoff

Monthly positional JSON records bound requests and avoid browser joins. Broad historical filters still load tens of megabytes. Keep this explicit as a portfolio-scale tradeoff. Customer identifiers, coordinates, addresses and review text are excluded; opaque order/seller IDs and historical dates remain for evidence traceability. Adapted data retains CC BY-NC-SA 4.0 attribution and licensing.

## 2026-10-25: Local delivery; hosting deferred

The user explicitly chose to keep DispatchLens local for now. Do not resume deployment or request hosting access unless the user later asks. Keep the private repository and reproducible local workflow maintained. Hosted availability remains unverified and is not claimed.

## 2026-10-25: Insight-first refinement using existing data

The user asked to prioritise refinement and bug prevention, show main insights first and use focused routes for deeper information. Official metadata still reports version 2. Reuse freight, categories, positive product weights, promise lead times and review dates from the verified source. Additional datasets are reviewed for operational usefulness; see data_opportunities.md.

Use an executive summary and focused delay-stage, seller, geography, product/freight, customer-experience, queue, evidence, quality and validation routes. Static hash links encode applied filters and support reload. The fixed retrospective validation stays separate and unchanged. Hosting remains deferred.

## 2026-10-25: Review timing changes interpretation

4,165 of 5,793 selected reviews on late default-cohort orders predate actual delivery. Preserve review selection, expose timing coverage and show an on/after-delivery sensitivity. The source describes surveys issued at receipt or when the promise date is due. Neither comparison is causal; the restricted subset is not a causal correction.

## 2026-10-25: Regression prevention and safer rebuilds

Shared pure analytical helpers are checked against SQL. New checks cover category peers, freight reconciliation, complete weights, severity boundaries, review timing, direct-link/outcome wiring, immutable applied filters, stale responses, request deduplication and schema-error retries. Generated files use atomic replacement to avoid serving partially rewritten JSON. Blank categories become Unknown explicitly.

## 2026-10-25: Charts first, detailed evidence on demand

Interpret the user's readability request as a simpler interface. Use native SVG/CSS charts with labelled common scales and written values/denominators. Avoid a new chart dependency. Lead with monthly trend, outcome breakdown and focused comparisons; preserve exact tables in native keyboard-accessible disclosures. Show order dates, destinations and outcomes before opaque IDs. Stable seller display references map to source IDs and are never represented as business names.

Keep origin/destination-pair chart links honest: without a separate origin filter, their action opens destination evidence and is labelled accordingly. The underlying analytical model and original identifiers remain intact.

## 2026-10-26: Group routes around the investigation workflow

The user requested professional separation of main topics. Retain the existing static hash routes, which support direct links and reload without requiring server rewrite rules. Make their separation visible through grouped navigation and descriptive workspace links. Remove destination-level detail and duplicated expanded full-summary evidence from the overview; those topics remain on dedicated routes. This is a presentation refinement with no metric or data changes.

## 2026-10-26: Reduce visual competition for showcase use

The user found the grouped horizontal menu and overview cluttered. Move navigation to a stable sidebar on desktop, use an independently scrolling menu on mobile, and remove duplicated overview metrics and page-directory cards. Preserve all existing routes, evidence denominators, applied filters and source attribution. Prefer typography and whitespace over decorative photography or additional interface elements.

## 2026-10-26: Finish the agreed local release against explicit gates

Interpret the user's completion request as completing the authorised local portfolio workflow and showcase package, retaining the earlier local-only hosting decision. Record tested behavior and remaining source/scale limitations rather than promising zero bugs or production readiness. Provide a release checklist, current screenshots, a case study, walkthrough and interview guide.

Use pushState for analytical drill-through so browser Back returns to the source analysis; ordinary filter/search updates replace the current entry. The skip link changes focus without changing the hash route. Mobile page navigation uses a collapsible menu that closes on selection. Keep desktop overview charts fully visible while retaining internal chart scrolling at small widths.

## 2026-10-26: Add useful investigation context without expanding the overview

The user authorised final enhancements where they improve clarity or extract more useful source information. Use existing promise timestamps for fixed descriptive bands, a native HTML/CSS milestone flow, and optional priority briefs. Keep new detail on focused pages and in disclosures. Do not introduce unrelated datasets, decorative stock photos, inferred carrier paths or a causal recommendation to widen promises. Band minimum volume is a warning rather than a selection rule; disclose coverage and retain unavailable rates.

## 2026-10-26: Isolate navigation disclosure spacing

Content details margins must not affect sidebar topic groups. Use explicit navigation spacing, readable title-case topic labels and native single-open accordion behavior to reduce clutter. Keep the keyboard focus indicator visible and constrain expanded navigation on short mobile screens.

## 2026-10-26: Paired bars answer the requested comparison

The user clarified that comparisons should appear across main routes. Use a shared paired late-rate chart on seller, destination and category pages, retaining explicit benchmark populations and denominators. Do not add unrelated charts to evidence records or change frozen validation. Omit the focal dimension filter only for its external benchmark and exclude the focal group from peers; disclose pooled-population limitations.

## 2026-10-26: Publish the dashboard through GitHub Pages

The user explicitly authorised a public GitHub Pages website. Preserve repository privacy and deploy only the licensed, derived dist artifact. Use GitHub Actions with contents-read, Pages-write and short-lived deployment identity permissions. Keep the reproducible source pipeline separate from static deployment; validate committed analytical exports before upload. Record the real deployment URL and checks only after success.
