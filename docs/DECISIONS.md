# Design decisions

## Historical operational investigation

The project prioritises recurring delivery problems and order evidence. It does not provide live tracking, causal attribution or carrier rankings. Brazilian data demonstrates the workflow; it does not estimate Indian delivery performance.

## Order-grain SQL model

Delivery timestamps are order-level. Aggregate items and select one review before joining. Preserve integer-cent amounts, Unknown dimensions and all orders. Multi-seller orders remain in overall metrics but are excluded from seller attribution. Metric eligibility is independent; bad handoff chronology need not invalidate a usable delivery comparison.

## Transparent comparisons

Use late counts to rank priority groups and rates/sample sizes/95% Wilson intervals as supporting context. Minimum 50 is a disclosed project policy. Seller peers retain same-destination external orders; destination/category comparisons explicitly omit the focal dimension filter and exclude the focal group. These are pooled observational comparisons, not causal estimates.

## Frozen validation

Select 2017 seller priorities using outcomes before 1 February 2018; evaluate February–June 2018 with January as a maturation gap. Compare top-ten late-count selection against top-ten prior volume. Reviews do not influence selection. Current statuses cannot fully reconstruct past transitions; maturity buffers are sensitivity policies, not documented extraction dates.

## Review interpretation

Many selected reviews on late orders precede actual delivery. Present both unrestricted and on/after-delivery comparisons with coverage. The restricted population is not a causal correction.

## Static, accessible interface

Use light surfaces, full state names, plain-language findings, focused routes and native HTML/SVG charts. Vertical paired comparisons share zero-based percentage scales. Keep exact evidence in disclosures and source identifiers available on demand. Seller references are aliases, not company names. Hash routes retain filters; drill-through preserves browser history and accessible focus.

## Public dashboard, private source

The user authorised GitHub Pages on 26 October 2026. Publish only licensed, derived dist artifacts through Actions. Keep raw inputs, local database, credentials, private documentation and test fixtures outside the website. Repository visibility remains private.

## Lean repository

The user requested only necessary files. Keep preparation code, inspectable SQL, required runtime artifacts, meaningful tests, core analytical evidence and concise showcase/deployment guides. Consolidate repeated notes and keep one current preview. Test reference JSON belongs in tests/fixtures. Old iterations are recoverable through Git; local archives and experiments remain ignored.

## Compare all groups together
Lead dimension routes with one bar per qualifying group on a common zero-based scale, without a top-six truncation. Clear only the focal dimension filter to preserve cross-group comparison. Default to 15 groups with a count slider and responsive columns, without horizontal chart scrolling. Keep the existing external-peer comparisons as supporting context; group rates remain descriptive and subject to order-mix differences.

## Structured comparison workspace
Sellers, destinations and categories share a compact search/count/measure/sort toolbar, one primary chart, an observed summary and expandable evidence. Supporting charts and peer comparisons sit behind a disclosure. Rate compares frequency; late count compares operational volume. The selected measure controls ranking by default; name and eligible-volume sorting are explicit alternatives. The shared axis uses all qualifying groups before chart search/count truncation, preventing visual rescaling as the slider changes. Search affects only this chart; focal-dimension filter clearing and single-seller/category rules remain disclosed. Every selected bar retains its full display name at every count within one chart. Bars and axis type compact as the count grows; extra plot rows and rank-number substitutions are explicitly rejected by the user. A readable detail strip supports pointer, touch and keyboard inspection. Hundreds of categories cannot have large, readable labels simultaneously in a fixed-width plot; search and a lower count support closer inspection. Retralytix provided the information-hierarchy reference; no source code or assets were copied.
