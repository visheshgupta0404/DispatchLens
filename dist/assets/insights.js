/* Focused routes and narrative presentation; every calculation uses Analytics. */
const routeInfo = {
  overview: {
    label: "Executive summary",
    title: "Delivery performance overview",
    description:
      "Monitor delivery outcomes and identify the areas that need a closer look.",
  },
  investigate: {
    label: "Delay stages",
    title: "Find where elapsed time accumulates.",
    description:
      "Compare approval, handoff and delivery timing with independent eligibility at every stage.",
  },
  sellers: {
    label: "Sellers",
    title: "Find recurring seller segments.",
    description:
      "Rank observed late-order volume and compare with other sellers serving the same destination.",
  },
  geography: {
    label: "Geography",
    title: "See where late deliveries concentrate.",
    description:
      "Compare destination states and origin–destination segments. These are geographic pairs, not carrier routes.",
  },
  products: {
    label: "Products & freight",
    title: "Add product and freight context.",
    description:
      "Investigate category patterns, recorded product weight and freight charges without assigning causes.",
  },
  experience: {
    label: "Customer experience",
    title: "Connect delivery outcomes to review evidence.",
    description:
      "Compare score distributions, coverage and review timing. Associations do not establish causality.",
  },
  queue: {
    label: "Investigation queue",
    title: "Turn observed problems into a review list.",
    description:
      "Prioritise late-order volume, inspect comparison support and open the affected orders.",
  },
  orders: {
    label: "Order evidence",
    title: "Inspect the orders behind each signal.",
    description:
      "Search, filter outcomes and inspect source timestamps before exporting the evidence.",
  },
  quality: {
    label: "Data quality",
    title: "Make exclusions and coverage visible.",
    description:
      "Inspect source missingness, review ambiguity, chronology exceptions and attribution limits.",
  },
  validation: {
    label: "Temporal validation",
    title: "Check whether priorities persisted.",
    description:
      "Review the fixed historical holdout, volume baseline and maturity-buffer sensitivity.",
  },
};
// IBGE federation units: https://educa.ibge.gov.br/jovens/conheca-o-brasil/territorio/19637-divisao-territorial.html
// Codes remain source keys; visible geographic labels use full names.
const stateNames = Object.freeze({
  AC: "Acre",
  AL: "Alagoas",
  AP: "Amapá",
  AM: "Amazonas",
  BA: "Bahia",
  CE: "Ceará",
  DF: "Distrito Federal",
  ES: "Espírito Santo",
  GO: "Goiás",
  MA: "Maranhão",
  MT: "Mato Grosso",
  MS: "Mato Grosso do Sul",
  MG: "Minas Gerais",
  PA: "Pará",
  PB: "Paraíba",
  PR: "Paraná",
  PE: "Pernambuco",
  PI: "Piauí",
  RJ: "Rio de Janeiro",
  RN: "Rio Grande do Norte",
  RS: "Rio Grande do Sul",
  RO: "Rondônia",
  RR: "Roraima",
  SC: "Santa Catarina",
  SP: "São Paulo",
  SE: "Sergipe",
  TO: "Tocantins",
});
const stateName = (code) => stateNames[code] || String(code ?? "Unknown");
const segmentLabel = (id) => String(id).split(" → ").map(stateName).join(" → ");
const pretty = (value) => String(value ?? "Unknown").replaceAll("_", " ");
const money = (n) =>
  n == null
    ? "—"
    : new Intl.NumberFormat("en", {
        style: "currency",
        currency: "BRL",
        maximumFractionDigits: 2,
      }).format(n);
function defaultFilters() {
  return {
    start: "2017-01",
    end: "2018-06",
    state: "",
    seller: "",
    category: "",
    minimum: 50,
  };
}
function readControls() {
  return {
    start: $("#start").value,
    end: $("#end").value,
    state: $("#state").value,
    seller: $("#seller").value.trim(),
    category: $("#category").value,
    minimum: Number($("#minimum").value),
  };
}
function syncControls(f) {
  for (const key of ["start", "end", "state", "seller", "category", "minimum"])
    $("#" + key).value = f[key];
}
function validateFilters(f) {
  if (
    !/^\d{4}-(0[1-9]|1[0-2])$/.test(f.start) ||
    !/^\d{4}-(0[1-9]|1[0-2])$/.test(f.end) ||
    f.start > f.end
  )
    throw Error("Choose a valid purchase-month range.");
  if (!Number.isInteger(f.minimum) || f.minimum < 1 || f.minimum > 1000000)
    throw Error(
      "Minimum segment orders must be a whole number from 1 to 1,000,000.",
    );
  if (f.state && !meta.states.includes(f.state))
    throw Error("Unknown destination state in the filters.");
  if (f.category && !meta.categories.includes(f.category))
    throw Error("Unknown product category in the filters.");
}
function readRoute() {
  const [path, query = ""] = location.hash.slice(1).split("?"),
    params = new URLSearchParams(query),
    base = defaultFilters();
  return {
    route: routeInfo[path] ? path : "overview",
    filters: {
      start: params.get("from") ?? base.start,
      end: params.get("to") ?? base.end,
      state: params.get("state") || "",
      seller: params.get("seller") || "",
      category: params.get("category") || "",
      minimum: params.has("min") ? Number(params.get("min")) : 50,
    },
    search: params.get("q") || "",
    outcome: ["all", "late", "on_time", "severe", "excluded"].includes(
      params.get("outcome"),
    )
      ? params.get("outcome")
      : "all",
  };
}
function routeURL(route, filters = applied, extra = {}) {
  const p = new URLSearchParams({ from: filters.start, to: filters.end });
  for (const key of ["state", "seller", "category"])
    if (filters[key]) p.set(key, filters[key]);
  if (filters.minimum !== 50) p.set("min", String(filters.minimum));
  if (route === "orders") {
    if (extra.q ?? search) p.set("q", extra.q ?? search);
    if ((extra.outcome ?? outcome) !== "all")
      p.set("outcome", extra.outcome ?? outcome);
  }
  return "#" + route + "?" + p.toString();
}
function writeRoute(route, push = false) {
  history[push ? "pushState" : "replaceState"](null, "", routeURL(route));
}
function applyDrill(spec) {
  const next = { ...applied };
  for (const key of ["start", "end", "state", "seller", "category", "minimum"])
    if (key in spec) next[key] = spec[key];
  search = spec.q || "";
  outcome = spec.outcome || "all";
  return apply({ filters: next, route: spec.route || "orders", pushHistory: true, focusPage: true });
}
function drill(label, spec) {
  const index = drilldowns.push(spec) - 1;
  return `<button class="text-button" data-drill="${index}">${esc(label)} <span aria-hidden="true">↗</span></button>`;
}
function insight(title, value, body, action) {
  return `<article class="insight-card"><p class="eyebrow">${esc(title)}</p><strong>${value}</strong><p>${body}</p>${action || ""}</article>`;
}
function insightSection(title, body) {
  return `<section class="insight-section" aria-label="${esc(title)}"><div class="section-heading"><p class="eyebrow">${esc(title)}</p><span class="tag">Current applied filters</span></div><div class="insight-grid">${body}</div></section>`;
}
function empty(message) {
  return `<p class="empty">${esc(message)}</p>`;
}
function overviewViewDetails() {
  const e = Analytics.executive(filtered, applied.minimum),
    s = e.s,
    rv = e.reviews,
    lateReview = rv.find((x) => x.late),
    ontimeReview = rv.find((x) => !x.late);
  if (!s.n)
    return panel(
      "No eligible completed orders",
      empty(
        "No eligible delivery comparisons match these filters. Broaden the period or clear filters. Excluded orders remain available in Order evidence.",
      ) +
        drill("Inspect excluded orders", {
          route: "orders",
          outcome: "excluded",
        }),
    );
  const narrative = insightSection(
    "Main insights",
    insight(
      "Delivery promise misses",
      pct(s.rate),
      `${fmt(s.k)} late of ${fmt(s.n)} eligible completed orders. ${fmt(s.severe)} were more than seven days late (${pct(Analytics.ratio(s.severe, s.k))} of late orders).`,
      drill("Inspect late orders", { route: "orders", outcome: "late" }),
    ) +
      (e.peak
        ? insight(
            "Highest observed monthly late rate",
            esc(e.peak.id) + " · " + pct(e.peak.s.rate),
            `${fmt(e.peak.s.k)} late / ${fmt(e.peak.s.n)} eligible. Months require at least ${fmt(applied.minimum)} eligible orders; this is not a significance test.`,
            drill("Investigate this cohort", {
              route: "investigate",
              start: e.peak.id,
              end: e.peak.id,
            }),
          )
        : insight(
            "Monthly comparison",
            "Limited support",
            "No purchase month meets the applied minimum volume.",
            drill("Review monthly evidence", { route: "investigate" }),
          )) +
      (lateReview.n && ontimeReview.n
        ? insight(
            "Reviews answered before delivery",
            pct(Analytics.ratio(lateReview.before, lateReview.n)),
            `${fmt(lateReview.before)} / ${fmt(lateReview.n)} selected reviews on late orders predate delivery. Low scores among answers on/after delivery: ${pct(Analytics.ratio(lateReview.postLow, lateReview.postN))} vs ${pct(Analytics.ratio(ontimeReview.postLow, ontimeReview.postN))} for on-time orders.`,
            drill("Check review evidence", { route: "experience" }),
          )
        : insight(
            "Review comparison",
            "Limited coverage",
            "Both outcome groups need valid selected reviews for a comparison.",
            drill("Inspect coverage", { route: "experience" }),
          )),
  );
  return (
    narrative +
    '<div class="cards">' +
    card(
      "Eligible completed orders",
      fmt(s.n),
      `${fmt(s.excluded)} exclusions from ${fmt(filtered.length)} orders`,
    ) +
    card(
      "Median lateness",
      fmt(s.median) + " days",
      "Among late eligible orders · calendar days",
    ) +
    card(
      "Merchandise on late orders",
      money(s.cents / 100),
      "Item prices only · not lost revenue",
    ) +
    card(
      "Freight on late orders",
      money(s.freightCents / 100),
      "Recorded item freight · not carrier cost",
    ) +
    "</div>" +
    '<div class="grid2">' +
    panel(
      "Where to focus next",
      (e.destination
        ? `<p><strong>${esc(stateName(e.destination.id))}</strong> contributes ${fmt(e.destination.s.k)} late orders (${pct(Analytics.ratio(e.destination.s.k, s.k))} of filtered late orders), from ${fmt(e.destination.s.n)} eligible completed orders.</p>` +
          drill("Explore this destination", {
            route: "geography",
            state: e.destination.id,
          })
        : empty("No destination meets the minimum volume.")) +
        (e.category
          ? `<p><strong>${esc(pretty(e.category.id))}</strong> has the largest observed late count among qualifying single-category groups: ${fmt(e.category.s.k)} / ${fmt(e.category.s.n)} eligible.</p>` +
            drill("Explore this category", {
              route: "products",
              category: e.category.id,
            })
          : ""),
    ) +
    panel(
      "Late-order severity",
      severityTable(filtered) +
        '<p class="note">Severity bands are project conventions. Excluded orders do not enter these denominators.</p>' +
        drill("Inspect delays over seven days", {
          route: "orders",
          outcome: "severe",
        }),
    ) +
    "</div>" +
    trendView()
  );
}
function severityTableDetails(rs) {
  return table(
    ["Delivery outcome", "Orders / eligible", "Share"],
    Analytics.severity(rs).map(
      (b) =>
        `<tr><td>${esc(b.label)}</td><td>${fmt(b.n)} / ${fmt(b.denominator)}</td><td>${pct(Analytics.ratio(b.n, b.denominator))}</td></tr>`,
    ),
  );
}
function trendViewDetails() {
  const months = Analytics.grouped(filtered, (r) => r.purchase_month, 0).sort(
      (a, b) => a.id.localeCompare(b.id),
    ),
    max = Math.max(0.25, ...months.map((x) => x.s.rate || 0));
  return panel(
    "Monthly delivery performance",
    "<p>Purchase cohorts; actual delivery is compared with the promised calendar date. Complete displayed values remain available alongside each bar.</p>" +
      months
        .map(
          (x) =>
            `<div class="bar-row"><span>${esc(x.id)}</span><div class="bar-track"><div class="bar" style="width:${(100 * (x.s.rate || 0)) / max}%"></div></div><span>${pct(x.s.rate)} · ${fmt(x.s.k)}/${fmt(x.s.n)}</span></div>`,
        )
        .join("") +
      `<p class="note">Full bar width = ${pct(max)} late. Sparse opening and immature closing cohorts can distort rates; default analysis uses January 2017–June 2018.</p>`,
  );
}
function delayViewDetails() {
  const e = filtered.filter((r) => r.eligible),
    late = e.filter((r) => r.late),
    ontime = e.filter((r) => !r.late);
  return (
    insightSection(
      "Stage signals",
      insight(
        "Late-order post-handoff duration",
        fmt(
          q(
            late.map((r) => r.post_days),
            0.5,
          ),
        ) + " days",
        `Median among ${fmt(late.filter((r) => r.post_days != null).length)} usable late-order intervals. On-time median: ${fmt(
          q(
            ontime.map((r) => r.post_days),
            0.5,
          ),
        )} days.`,
        drill("Inspect late-order timelines", {
          route: "orders",
          outcome: "late",
        }),
      ) +
        insight(
          "Promise lead time",
          fmt(
            q(
              e.map((r) => r.promised_days),
              0.5,
            ),
          ) + " days",
          `Median calendar days from purchase to promise; ${fmt(e.filter((r) => r.promised_days != null).length)} eligible completed orders. Longer delivery time and shorter promises can both affect lateness.`,
          drill("Explore geographic context", { route: "geography" }),
        ),
    ) +
    panel(
      "Stage-by-stage comparison",
      '<p>Independent valid/excluded intervals; medians and 90th percentiles use elapsed days. Approval-to-handoff does not include approval delay.</p><div class="grid2"><div><h3>Late orders</h3>' +
        duration(late) +
        "</div><div><h3>On-time orders</h3>" +
        duration(ontime) +
        "</div></div>",
    ) +
    panel(
      "Approval delay and promise context",
      table(
        ["Measure", "Usable n / eligible", "Median days", "90th percentile"],
        [
          ["Purchase → approval", "approval_days"],
          ["Purchase → promised date (calendar)", "promised_days"],
        ].map(
          ([label, key]) =>
            `<tr><td>${label}</td><td>${fmt(e.filter((r) => r[key] != null).length)} / ${fmt(e.length)}</td><td>${fmt(
              q(
                e.map((r) => r[key]),
                0.5,
              ),
            )}</td><td>${fmt(
              q(
                e.map((r) => r[key]),
                0.9,
              ),
            )}</td></tr>`,
        ),
      ),
    ) +
    trendView()
  );
}
function sellerViewDetails() {
  const list = segments(sellerKey),
    top = list[0];
  return (
    insightSection(
      "Seller signals",
      top
        ? insight(
            "Largest observed late count",
            fmt(top.s.k) + " late orders",
            `Seller ${esc(top.rs[0].seller_id)} → ${esc(stateName(top.rs[0].customer_state))}. ${fmt(top.s.n)} eligible orders, ${pct(top.s.rate)} late; peer late rate ${pct(top.p.rate)} from ${fmt(top.p.n)} orders.`,
            drill("Inspect these late orders", {
              route: "orders",
              seller: top.rs[0].seller_id,
              state: top.rs[0].customer_state,
              outcome: "late",
            }),
          )
        : insight(
            "Comparison support",
            "No qualifying segments",
            `No seller–destination segment meets the applied minimum of ${fmt(applied.minimum)} eligible orders.`,
            "",
          ),
    ) +
    panel(
      "Seller → destination evidence",
      `<p>Only single-seller eligible orders support attribution. ${fmt(filtered.filter((r) => r.seller_count > 1).length)} multi-seller orders and ${fmt(filtered.filter((r) => r.seller_count === 0).length)} orders without items remain outside seller comparisons. Peers retain the same period, destination and category filters and exclude the focal seller. Category/month mixes can still differ.</p>` +
        segmentTable(list),
    )
  );
}
function geographyViewDetails() {
  const destinations = Analytics.grouped(
      filtered,
      (r) => r.customer_state,
      applied.minimum,
    ),
    top = destinations[0];
  return (
    insightSection(
      "Geographic signals",
      top
        ? insight(
            "Largest destination late volume",
            esc(stateName(top.id)) + " · " + fmt(top.s.k) + " late",
            `${fmt(top.s.k)} / ${fmt(top.s.n)} eligible completed orders (${pct(top.s.rate)}). High volume does not establish an unusually high underlying rate.`,
            drill("Inspect destination evidence", {
              route: "orders",
              state: top.id,
              outcome: "late",
            }),
          )
        : insight(
            "Destination evidence",
            "Limited support",
            "No destination meets the applied minimum.",
            "",
          ),
    ) +
    panel(
      "Destination states",
      table(
        [
          "Destination",
          "Late / eligible",
          "Late rate · 95% Wilson",
          "Median promise days",
          "Median delivery days",
          "Evidence",
        ],
        destinations.map((x) => {
          const ci = wilson(x.s.k, x.s.n);
          return `<tr><td>${esc(stateName(x.id))}</td><td>${fmt(x.s.k)} / ${fmt(x.s.n)}</td><td>${pct(x.s.rate)} · ${pct(ci[0])}–${pct(ci[1])}</td><td>${fmt(
            q(
              x.rs.filter((r) => r.eligible).map((r) => r.promised_days),
              0.5,
            ),
          )}</td><td>${fmt(
            q(
              x.rs.filter((r) => r.eligible).map((r) => r.fulfilment_days),
              0.5,
            ),
          )}</td><td>${drill("Inspect late orders", { route: "orders", state: x.id, outcome: "late" })}</td></tr>`;
        }),
      ),
    ) +
    panel(
      "Origin state → destination state",
      `<p>Single-seller eligible orders only. Peers share destination, period and category and exclude the focal origin state. Geographic segments do not identify carriers, actual paths or responsibility.</p>` +
        segmentTable(segments(geoKey)),
    )
  );
}
function productGroups() {
  return Analytics.grouped(
    filtered.filter((r) => r.category_count === 1),
    (r) => r.category,
    applied.minimum,
  );
}
function productViewDetails() {
  const e = filtered.filter((r) => r.eligible),
    list = productGroups(),
    top = list[0],
    freight = e.filter((r) => Analytics.freightRatio(r) != null),
    weights = e.filter((r) => r.total_weight_kg != null);
  return (
    insightSection(
      "Product and freight signals",
      (top
        ? insight(
            "Largest category late volume",
            esc(pretty(top.id)),
            `${fmt(top.s.k)} late / ${fmt(top.s.n)} eligible single-category orders (${pct(top.s.rate)}). This is observed volume; category mix and destination may explain differences.`,
            drill("Inspect category late orders", {
              route: "orders",
              category: top.id,
              outcome: "late",
            }),
          )
        : insight(
            "Category support",
            "No qualifying groups",
            "Broaden the filters or lower the disclosed minimum.",
            "",
          )) +
        insight(
          "Freight / merchandise",
          pct(q(freight.map(Analytics.freightRatio), 0.5)),
          `Median order-level ratio among ${fmt(freight.length)} eligible orders with positive merchandise value and items. Freight is a recorded charge, not observed logistics cost.`,
          "",
        ),
    ) +
    panel(
      "Category evidence",
      `<div class="row"><p>Single-category orders only; Unknown remains a group. ${fmt(e.filter((r) => r.category_count > 1).length)} eligible multi-category orders and ${fmt(e.filter((r) => r.category_count === 0).length)} without category attribution are excluded. Minimum ${fmt(applied.minimum)} eligible orders.</p><button data-export-context="categories">Export category evidence CSV</button></div>` +
        (list.length
          ? table(
              [
                "Category",
                "Late / eligible",
                "Late rate · 95% Wilson",
                "Median freight (BRL)",
                "Median weight kg / known n",
                "Evidence",
              ],
              list.map((x) => {
                const er = x.rs.filter((r) => r.eligible),
                  ci = wilson(x.s.k, x.s.n),
                  known = er.filter((r) => r.total_weight_kg != null);
                return `<tr><td>${esc(pretty(x.id))}</td><td>${fmt(x.s.k)} / ${fmt(x.s.n)}</td><td>${pct(x.s.rate)} · ${pct(ci[0])}–${pct(ci[1])}</td><td>${money(
                  q(
                    er.map((r) => r.freight_cents / 100),
                    0.5,
                  ),
                )}</td><td>${fmt(
                  q(
                    known.map((r) => r.total_weight_kg),
                    0.5,
                  ),
                )} / ${fmt(known.length)}</td><td>${drill("Inspect late orders", { route: "orders", category: x.id, outcome: "late" })}</td></tr>`;
              }),
            )
          : empty("No single-category group meets the minimum.")),
    ) +
    panel(
      "Recorded weight and delivery outcomes",
      `<p>Order weight is the sum of recorded product weights only when every item has a positive known weight. ${fmt(weights.length)} / ${fmt(e.length)} eligible orders have complete weight; ${fmt(e.length - weights.length)} are excluded from weight comparisons. Weight bands are project conventions, not shipping classes.</p>` +
        table(
          [
            "Recorded order weight",
            "Late / eligible",
            "Late rate",
            "Median post-handoff days",
          ],
          [
            ["Under 1 kg", (r) => r.total_weight_kg < 1],
            [
              "1 to under 5 kg",
              (r) => r.total_weight_kg >= 1 && r.total_weight_kg < 5,
            ],
            ["5 kg or more", (r) => r.total_weight_kg >= 5],
          ].map(([label, test]) => {
            const rs = weights.filter(test),
              s = stats(rs);
            return `<tr><td>${label}</td><td>${fmt(s.k)} / ${fmt(s.n)}</td><td>${pct(s.rate)}</td><td>${fmt(
              q(
                rs.map((r) => r.post_days),
                0.5,
              ),
            )}</td></tr>`;
          }),
        ),
    ) +
    panel(
      "Financial interpretation",
      "<p>Merchandise and freight are aggregated once per order from item rows and reconciled to the source. They measure charges attached to observed deliveries. They do not measure profit, carrier cost, refunds, avoidable expenditure or lost revenue.</p>",
    )
  );
}
function experienceViewDetails() {
  const rv = Analytics.reviews(filtered),
    late = rv.find((x) => x.late),
    on = rv.find((x) => !x.late);
  return (
    insightSection(
      "Customer-experience signals",
      insight(
        "Low selected review scores",
        pct(late.rate) + " vs " + pct(on.rate),
        `Late vs on-time reviewed orders: ${fmt(late.low)}/${fmt(late.n)} and ${fmt(on.low)}/${fmt(on.n)} scored 1–2. Coverage and review timing may differ.`,
        drill("Inspect reviewed-order timelines", {
          route: "orders",
          outcome: "late",
        }),
      ) +
        insight(
          "Low scores: on/after delivery only",
          pct(Analytics.ratio(late.postLow, late.postN)) +
            " vs " +
            pct(Analytics.ratio(on.postLow, on.postN)),
          `Late vs on-time: ${fmt(late.postLow)}/${fmt(late.postN)} and ${fmt(on.postLow)}/${fmt(on.postN)} timing-eligible selected reviews. This is a different subset, not a causal estimate.`,
          "",
        ) +
        insight(
          "Reviews answered before delivery",
          fmt(rv.reduce((n, r) => n + r.before, 0)),
          `Of ${fmt(rv.reduce((n, r) => n + r.n, 0))} valid selected reviews on eligible completed orders. These reviews cannot be interpreted as an assessment made after the observed delivery.`,
          "",
        ),
    ) +
    panel(
      "Scores and coverage",
      table(
        [
          "Outcome",
          "Low (1–2) / reviewed",
          "Low rate · 95% Wilson",
          "Reviewed / eligible",
          "Before delivery / unknown timing",
        ],
        rv.map((x) => {
          const ci = wilson(x.low, x.n);
          return `<tr><td>${x.late ? "Late" : "On time"}</td><td>${fmt(x.low)} / ${fmt(x.n)}</td><td>${pct(x.rate)} · ${pct(ci[0])}–${pct(ci[1])}</td><td>${fmt(x.n)} / ${fmt(x.eligible)}</td><td>${fmt(x.before)} / ${fmt(x.timingUnknown)}</td></tr>`;
        }),
      ),
    ) +
    panel(
      "Selected score distribution",
      table(
        [
          "Outcome",
          "Score 1",
          "Score 2",
          "Score 3",
          "Score 4",
          "Score 5",
          "Valid reviews",
        ],
        rv.map(
          (x) =>
            `<tr><td>${x.late ? "Late" : "On time"}</td>${x.distribution.map((n) => `<td>${fmt(n)}</td>`).join("")}<td>${fmt(x.n)}</td></tr>`,
        ),
      ),
    ) +
    panel(
      "Sensitivity: reviews answered on or after delivery",
      table(
        [
          "Outcome",
          "Low scores / timing-eligible reviews",
          "Low rate",
          "Excluded timing",
        ],
        rv.map(
          (x) =>
            `<tr><td>${x.late ? "Late" : "On time"}</td><td>${fmt(x.postLow)} / ${fmt(x.postN)}</td><td>${pct(Analytics.ratio(x.postLow, x.postN))}</td><td>${fmt(x.n - x.postN)}</td></tr>`,
        ),
      ) +
        '<p class="note">This is a sensitivity comparison using the same selected review. It does not replace the original selection, prove that the score concerns delivery, or establish a causal effect. Comments are not exported or analysed.</p>',
    ) +
    panel(
      "Reviews by delay severity",
      table(
        ["Delivery outcome", "Low scores / valid reviews", "Low rate"],
        Analytics.severity(filtered).map((b) => {
          const eligible = filtered.filter((r) => r.eligible),
            rs = eligible.filter((r) =>
              b.id === "on_time"
                ? r.days_late === 0
                : b.id === "1_3"
                  ? r.days_late >= 1 && r.days_late <= 3
                  : b.id === "4_7"
                    ? r.days_late >= 4 && r.days_late <= 7
                    : b.id === "8_14"
                      ? r.days_late >= 8 && r.days_late <= 14
                      : r.days_late >= 15,
            ),
            valid = rs.filter((r) => r.review_score != null),
            low = valid.filter((r) => r.review_score <= 2).length;
          return `<tr><td>${esc(b.label)}</td><td>${fmt(low)} / ${fmt(valid.length)}</td><td>${pct(Analytics.ratio(low, valid.length))}</td></tr>`;
        }),
      ),
    )
  );
}
function contextExport(kind) {
  if (kind === "categories")
    return productGroups().map((x) => ({
      category: x.id,
      eligible: x.s.n,
      late: x.s.k,
      late_rate: x.s.rate,
      wilson_low: wilson(x.s.k, x.s.n)[0],
      wilson_high: wilson(x.s.k, x.s.n)[1],
      median_freight_brl: q(
        x.rs.filter((r) => r.eligible).map((r) => r.freight_cents / 100),
        0.5,
      ),
      known_weight_orders: x.rs.filter(
        (r) => r.eligible && r.total_weight_kg != null,
      ).length,
    }));
  return [];
}
