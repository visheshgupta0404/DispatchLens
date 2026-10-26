# Verification record — 2026-10-25

## Initial implementation: automated evidence

A clean `python scripts/rebuild.py` completed successfully: source hashes verified, database regenerated, audit and web data exported, 15 Python tests passed and JavaScript parity checks passed. No third-party Python packages are required. Node syntax validation passed.

Fixtures verify same-promise-day and next-day delivery, missing handoff, reversed delivery and handoff chronology, multi-item integer-cent totals, multi-seller ambiguity, deterministic latest-review selection, and frozen outcome visibility. Full-data checks reconcile order counts and merchandise cents across joins, unique exports, omitted private fields and peer exclusion.

Actual JavaScript aggregation functions match three SQL reference filters. Seller-filter regression verifies peers remain external to the focal seller. Quantile behavior is checked against the defined interpolation rule.

## Browser evidence

Tested the running app at http://127.0.0.1:8765:

- Default overview: 86,288 orders, 83,696 eligible, 5,930 late; seven-day median lateness.
- February–March 2018 / SP: 5,740 orders, 5,603 eligible, 473 late; matches SQL.
- Queue: first qualifying filtered segment has 17 late / 99 eligible, 456 late / 5,444 peers.
- Queue CSV downloaded: 11 segments, first-row values reconciled with SQL.
- Inspect orders retains seller/destination/cohort filters.
- Search `172fec73f3614b511c8ae819916ae54a`: one order; promise 16 March 2018, delivered 22 March 2018, six calendar days late. Timeline shows source dates and independent durations.
- Order CSV downloaded: one matching row; ID, late days, timestamps, seller and merchandise cents reconcile with SQL.
- Pagination Next advances to page 2; delay investigation displays late/on-time median and 90th-percentile durations with separate valid/excluded counts.
- Unknown order search: zero records, disabled pagination and zero pages.
- Quality screen displays review denominators, chronology exceptions and fixed validation independently of current filters.
- Mobile viewport 390×844: one-column cards; measured document width equals client width (375 CSS pixels after scrollbar), no horizontal page overflow. Tables have their own scrolling containers. Viewport override reset.
- No captured browser JavaScript errors during the tested flow.

Screenshots: screenshots/overview.jpg, screenshots/order-evidence.jpg, screenshots/mobile.jpg. Screenshots show actual data, not mockups.

## Practical limits

Browser checks are recorded manual agent interactions, not a committed automated browser runner. Screen-reader and device-lab testing were not performed. The 28.8 MB derived JSON distribution is month-chunked but broad date selections still load most of it. Wilson intervals do not adjust for selection or within-seller dependence. Hosted verification is recorded separately after deployment.

## Deployment attempt

Private repository main contains the verified implementation. Vercel project creation returned 403 because the connection lacks a grant for the target team. Local CLI fallback could not initialise (npm lock error). User action is needed through the supplied Vercel consent link. No project or public deployment was created by the failed request; hosted verification remains pending.

## Refinement verification

The full updated rebuild completed successfully: 20 Python boundary/reconciliation checks, expanded JavaScript/SQL analytical parity and a separate route/loading regression suite. New fixtures cover blank categories, integer-cent freight, complete/missing weights, promise lead time and review timing. SQL references cover category filters, review timing groups and seller peers. Direct-link parsing, late-only evidence wiring, invalid filters, immutable in-flight state, stale responses, request deduplication and schema-error retry are checked against the actual application functions.

Verified in the browser:

- Summary leads with 5,930/83,696 late, 2,737 delays over seven days, March 2018's 1,328/7,003 observed peak and the 4,165/5,793 pre-delivery review qualification.
- Cohort insight opens Delay stages with March 2018 filters; focused navigation retains applied filters.
- March 2018/SP/bed_bath_table: category evidence shows 27 late/294 eligible from 300 orders. Downloaded category CSV matches SQL.
- Category drill-through uses Late only; 27 matching records and two pages remain correct after reload. A wiring defect caught during this check was fixed and added to the route regression suite.
- All focused route headings loaded; Quality and Validation are separate. The fixed temporal-validation JSON is unchanged from the prior verified milestone.
- Customer experience shows all-selected low scores 64.2% vs 9.5%, alongside on/after-delivery sensitivity 329/1,628 (20.2%) vs 7,286/77,147 (9.4%).
- Known order 172fec73f3614b511c8ae819916ae54a: one result, six calendar days late; context shows BRL 86.90 merchandise, BRL 16.24 freight, 1.4kg recorded weight, 18-day promise lead time and review answered 3.3 elapsed days before delivery. Timeline context receives keyboard focus.
- Empty 2025 cohorts show a useful no-eligible-orders message and an evidence path; Reset restores the default summary.
- At 390x844, both Summary and Products pages measured document/client width 375/375 CSS pixels. No horizontal page overflow; the viewport was reset afterward.
- No captured browser JavaScript errors in the final checked flow. Updated screenshots include summary, order evidence, mobile and customer experience.

Derived JSON now totals approximately 32.0 MB. Month chunks bound individual requests; broad periods still load most of the distribution. Browser checks are recorded interactions rather than a committed browser automation runner. They do not establish exhaustive device, accessibility or defect coverage. No hosted deployment was attempted during refinement.

## Full geographic names

The state selector, summary, geography/segment tables and order evidence now use full names. Coverage checks verify every customer state code has a mapped name and that seller identifiers remain unchanged in segment labels. Browser verification selected São Paulo using source key SP: 35,591 filtered orders, with 1,432/34,523 eligible late, and full origin/destination names displayed. CSV evidence retains source codes and adds readable name columns. Both JavaScript analytical-parity and routing suites passed. Name reference: IBGE territorial-division documentation, linked in insights.js.

## Chart-led reading verification

Presentation changed; the SQL facts, source data and frozen validation did not. All three JavaScript suites passed: analytical SQL parity, route/loading regression and visual rendering. The new rendering suite exercises all ten primary views, empty/zero populations, finite/nonnegative chart widths, unique IDs, seller-alias uniqueness, hidden source identifiers in order cards and correct destination-level geography actions. It is included in the one-command rebuild.

Browser evidence:

- Summary presents a monthly line chart and labelled 100% outcome breakdown. Default evidence remains 5,930 late / 83,696 eligible, with 77,766 on time. Month labels and chart typography were checked after reload.
- Filter controls open through Filter this analysis; Reset restores default scope. Seller options use readable references instead of raw hashes.
- Geographic bars retain exact written counts/rates. Geographic-pair actions explicitly open destination evidence, rather than claiming unsupported exact-origin filtering.
- Queue first card: Seller 0367 to Rio de Janeiro, 50 late / 207 eligible. Its action opens late-only dated order cards and a functioning delivery timeline. Source IDs remain available in native disclosures.
- Downloaded queue/order CSVs include readable seller references and full source keys. The first queue group's 50 late orders reconcile with the order export; every exported order has late=1 and the same seller reference.
- Summary and Products at 390x844 measured document/client width 375/375 CSS pixels. Charts scroll within their own container where needed; no page-level overflow. Viewport override reset afterward.
- No captured browser errors in the final verified flow. Updated summary, mobile and order-card screenshots are saved; chart-summary.jpg is a viewport-level reading preview.

These checks do not establish exhaustive browser, device or accessibility coverage. No deployment was attempted.


## Local showcase release verification — 26 October 2026

A final full rebuild passed 20 Python tests and all three JavaScript suites. Source checksums, order grain, amounts, timestamp/review eligibility, privacy exclusions, frozen validation and SQL/UI parity passed. Rebuild produced no changes to committed analytical outputs.

Release fixes: analytical drill-through now pushes browser history; filters/search replace the current entry. Back returns to the source analysis. The skip link focuses main content without changing its URL. Page changes close the mobile menu, focus the heading and return to the top. The median is disclosed in the overview takeaway. Desktop trend SVG fits its container (501/501 CSS pixels in the checked layout) and includes labels through June 2018. Release asset URLs contain content hashes.

Browser checks in the local Windows in-app browser:

- All ten default routes: correct title, active link, populated content and no duplicate IDs; document/client widths 1265/1265.
- All ten routes at 390x844: document/client widths 375/375; Browse pages opens, navigation works and selection closes the menu.
- Customer experience at 900x900, including expanded detail: document/client widths 885/885.
- Queue first group: Seller 0367 / Rio de Janeiro, 50 late / 207 eligible, peer n=10,549. Reload preserves seller/state/late-only filters; Back restores unfiltered Queue.
- Downloaded queue and order CSVs reconciled to SQL: 50 unique late order IDs match exactly, with full state names and seller references preserved.
- Product filter March 2018 / SP / bed_bath_table: 300 orders, 294 eligible, 27 late. Downloaded category CSV matches SQL. Page 2 of 3 works under 12-row pagination.
- Known order 172fec73f3614b511c8ae819916ae54a: six calendar days late, merchandise R$86.90, freight R$16.24, weight 1.4kg, review 3.3 elapsed days before delivery. Timeline takes focus.
- Empty search: 0 matching records and disabled Next. Empty 2025 cohorts: useful no-eligible-orders state. Reversed range: readable validation message. Reset returns to default scope.
- Peak-month action opens March 2018 Delay stages; Back restores default Summary. Keyboard skip activation keeps the same URL and focuses main-content.
- Customer experience: 64.2% vs 9.5% unrestricted, 20.2% vs 9.4% on/after-delivery. Fixed validation: 387/3,068 later late orders covered versus 298/3,068 for volume baseline.
- No captured browser warnings/errors in the final checked flow.

Current screenshots are indexed in screenshots/release/README.md; browser_release_checks.json records page observations. Local Markdown links and README image references were checked. GitHub metadata reconfirmed private; raw source files, processed databases and environment files are untracked.

This is evidence for the agreed local portfolio release. It is not exhaustive browser/device/accessibility certification, zero-defect assurance or production-service readiness. Hosting is deliberately deferred. There is no recorded-video artifact or public demo claim.

## Final context enhancement verification — 26 October 2026

A fresh full rebuild passed 20 Python tests and all three JavaScript suites. SQL/UI parity now covers sql/11_promise_windows.sql across all four context scopes; tests include 0/7/8/14/15/21/22/30/31 boundaries, null/negative/fractional lead times and empty denominators. Default eligible coverage is 83,696/83,696. Rates: 8–14 days: 329/7,180; 15–21 days: 1,616/19,590; 22–30 days: 3,007/38,406; 31+ days: 978/18,520. No eligible default orders in 0–7 days; the rate is unavailable, not zero.

Browser checked the delivery journey, promise chart, empty cohorts and an expanded priority brief. First group reconciles to SQL: 50 late, 27 severe, median lateness 9.5, pre 3.8/post 29.3 elapsed days, each stage n=50. Late-only drill-through still yields 50 matching records. At 390×844, expanded brief and delivery flow measured 375/375 document/client width. No captured browser warnings/errors. Updated investigation/queue screenshots are in the release folder. Main overview and fixed validation were not altered.

## Clearer monthly chart — 26 October 2026

Renamed the trend to Late deliveries by purchase month, added a dynamic plain-language highest-month takeaway and an amber labelled marker, and rounded the percentage scale to readable steps. Default message: March 2018, about 19 of every 100 eligible orders late (1,328/7,003). Qualification respects the applied minimum. Exact monthly evidence remains expandable. Rendering/routing/SQL-parity checks passed; browser confirmed the annotation and narrow-layout width288/288. Updated overview screenshot and focused trend preview. Also repaired incorrectly encoded static header symbols. Analytical definitions and data remain unchanged.

## Sidebar topic dropdowns — 26 October 2026

Converted Overview, Analysis, Investigation and Methodology into native expandable topic groups. Selecting a page opens its containing group; users can expand or collapse groups with pointer or keyboard. Existing mobile Browse pages menu remains available. Browser checks confirmed Analysis expands, Sellers navigation works and Enter collapses its child links. Routing and rendering suites passed. No data or metric changes.

## Sidebar formatting correction — 26 October 2026

Removed inherited content-details margins from navigation groups, replaced tiny uppercase headings with readable sentence-case labels, tightened child indentation and applied a restrained accessible focus outline. Native named disclosures keep one topic open at a time. Narrow-screen branding stacks cleanly and menu height is bounded with internal scrolling. Browser confirmed only Analysis opens on Sellers, Methodology closes Analysis, and Sellers navigation works. Narrow page/client width314/314 with no page overflow. Routing and visual suites passed; screenshot refreshed.

## Geography rate bars — 26 October 2026

Added an amber state late-rate chart alongside the existing teal late-count chart. Both retain full names, applied filters, minimum eligible volume and late-order drill-through. Rate bars include Wilson intervals and a mix/causality qualification. Default highest rate matches SQL: Alagoas81/358 (22.6%); the action opens81 late orders with stateAL. Browser checked narrow width343/343, state drill-through and Back. Three JavaScript suites passed, including empty rendering. Refreshed Geography screenshot and added geography-rate.png.

## Paired comparison verification — 26 October 2026

SQL12 reproduces default Alagoas81/358 versus5849/83338 for other destinations, and bed_bath_table648/8025 versus5265/75014 for other single-category orders. Browser shows the same values plus seller first group50/207 versus1381/10549. Rendering checks include full/empty views, invalid widths and nonnegative peer counts, with a filtered AL/category scope retaining outside-state peers. Routing, SQL/UI parity and rendering suites passed. All three changed pages measured343/343 document/client width in the checked narrow layout; no captured browser warnings/errors. Existing stage/review/validation comparisons remain unchanged.

## Vertical group comparisons — 26 October 2026

User clarified vertical side-by-side comparison bars. Converted the shared Sellers/Geography/Products comparisons to SVG grouped columns with zero-based common percentage scales, legend, percentage labels, wrapped group names and sample sizes. Exact counts and intervals remain in an adjacent native disclosure. Small screens scroll within the chart; Geography stacks panels to give the plot full width. No calculation or peer-scope changes. Rendering tests check twelve bars and nonnegative heights for each default comparison. Routing and SQL parity suites passed.

Browser checked all three default vertical plots: twelve bars each and document/client width343/343. Expanded product evidence retained648/8025 versus5265/75014 and the same Wilson intervals. No captured browser warnings/errors. Comparison screenshots refreshed.

## Public GitHub Pages verification — 26 October 2026

Published https://visheshgupta0404.github.io/DispatchLens/ through Actions run40276030786 (success). All ten routes loaded with populated content and document/client width1265/1265. Public default summary5930/83696; filtered March2018/SP/bed_bath_table300/294/27. Queue-to-late-orders, reload, CSV download and known six-day-late timeline passed. All50 downloaded CSV IDs reconciled to local SQL. Root, assets/app.js, metadata, March2018 shard and license returned200; AGENTS.md, source manifest and raw CSV paths returned404. GitHub metadata confirms repository private. No captured browser warnings/errors in the hosted flow. Live screenshot: screenshots/release/live-overview.png. Deployment uploads dist only and does not publish the complete source repository.

Final Pages run40276552547 succeeded for commit5aba9c3 with no annotations after action runtime upgrades. All five published scripts/styles matched the verified source after Git line-ending normalization.
