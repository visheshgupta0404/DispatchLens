/* Order facts are generated in SQL. UI aggregates only the filtered order grain. */
const $ = (s) => document.querySelector(s),
  fmt = (n) =>
    n == null
      ? "—"
      : Number(n).toLocaleString("en", { maximumFractionDigits: 1 }),
  pct = (n) => (n == null ? "—" : (100 * n).toFixed(1) + "%"),
  esc = (s) =>
    String(s ?? "Unknown").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
let meta,
  quality,
  validation,
  rows = [],
  filtered = [],
  cache = new Map(),
  page = 0,
  search = "",
  queue = [],
  generation = 0,
  loading = false,
  outcome = "all",
  drilldowns = [],
  applied = {
    start: "2017-01",
    end: "2018-06",
    state: "",
    seller: "",
    category: "",
    minimum: 50,
  };
const fetchJSON = async (p) => {
  const r = await fetch("data/" + p);
  if (!r.ok) throw Error("Could not load " + p);
  return r.json();
};
const { q, wilson, stats } = Analytics;
function table(headers, body) {
  return (
    '<div class="table-wrap"><table><thead><tr>' +
    headers.map((h) => '<th scope="col">' + h + "</th>").join("") +
    "</tr></thead><tbody>" +
    body.join("") +
    "</tbody></table></div>"
  );
}
const groups = Analytics.group;

function card(label, value, note) {
  return `<div class="card"><small>${label}</small><div class="value">${value}</div><small>${note}</small></div>`;
}
function panel(title, body) {
  return `<section class="panel"><h2>${title}</h2>${body}</section>`;
}
function duration(rs) {
  return table(
    ["Stage", "Eligible n / excluded", "Median days", "90th percentile"],
    ["pre_days", "post_days", "fulfilment_days"].map((key, i) => {
      const v = rs.filter((x) => x.eligible).map((x) => x[key]);
      return `<tr><td>${["Approval → handoff", "Handoff → delivery", "Purchase → delivery"][i]}</td><td>${fmt(v.filter((x) => x != null).length)} / ${fmt(v.filter((x) => x == null).length)}</td><td>${fmt(q(v, 0.5))}</td><td>${fmt(q(v, 0.9))}</td></tr>`;
    }),
  );
}
function overview() {
  return overviewView();
}

function segments(key) {
  return Analytics.peerSegments(
    filtered,
    Analytics.filterRows(rows, applied, { ignoreSeller: true }),
    key === sellerKey ? "seller" : "geography",
    applied.minimum,
  );
}

const sellerKey = (x) => x.seller_id + " → " + x.customer_state,
  geoKey = (x) => x.seller_state + " → " + x.customer_state;
function segmentTable(list, actions = false) {
  return table(
    [
      "Segment",
      "Late / eligible",
      "Late rate · 95% Wilson",
      "Peer late / eligible",
      "Difference",
      "Evidence",
    ],
    list
      .slice(0, 100)
      .map(
        (x, i) =>
          `<tr><td><code>${esc(segmentLabel(x.id))}</code></td><td>${fmt(x.s.k)} / ${fmt(x.s.n)}</td><td>${pct(x.s.rate)}<br>${pct(x.ci[0])}–${pct(x.ci[1])}</td><td>${fmt(x.p.k)} / ${fmt(x.p.n)}</td><td>${x.diff == null ? "—" : (100 * x.diff).toFixed(1) + " pp"}</td><td>${x.s.n < 50 ? "Small focal sample · " : ""}${x.p.n < 50 ? "Weak peer support" : "Same-destination peers"}${actions ? `<br><button data-segment="${i}">Inspect orders</button>` : ""}</td></tr>`,
      ),
  );
}

function queueDetailsView() {
  queue = segments(sellerKey);
  return (
    panel(
      "Investigation queue",
      '<div class="row"><p>Ranked by observed late-order count. Minimum volume is a disclosed project policy, not an industry standard.</p></div>' +
        (!queue.length
          ? '<p class="empty">No segments meet the minimum volume. Adjust the filters or threshold.</p>'
          : segmentTable(queue, true)),
    ) +
    panel(
      "Proposed next investigations",
      queue
        .slice(0, 5)
        .map((x) => {
          const late = x.rs.filter((r) => r.late),
            pre = q(
              late.map((r) => r.pre_days),
              0.5,
            ),
            post = q(
              late.map((r) => r.post_days),
              0.5,
            );
          return `<p><strong>${esc(segmentLabel(x.id))}</strong>: median pre-handoff ${fmt(pre)} days, post-handoff ${fmt(post)} days among ${fmt(late.length)} late orders (pre n=${fmt(late.filter((r) => r.pre_days != null).length)}, post n=${fmt(late.filter((r) => r.post_days != null).length)}), with independent eligibility. Review processing/handoff practices and transport timing/promises alongside the order evidence. ${x.p.n < 50 ? "Collect more peer evidence before drawing comparisons." : ""}</p>`;
        })
        .join("") +
        '<p class="note">These are investigation proposals. Ranking does not prove excess risk, fault, avoidable delays or financial benefit.</p>',
    )
  );
}
function matching() {
  const term = search.trim().toLowerCase();
  return Analytics.outcomeRows(filtered, outcome).filter(
    (x) => !term || x.order_id.toLowerCase().includes(term),
  );
}
function orderView() {
  const list = matching(),
    pageSize = 12,
    total = Math.ceil(list.length / pageSize);
  page = Math.max(0, Math.min(page, total - 1));
  return panel(
    "Order evidence",
    `<div class="row"><label>Delivery outcome<select id="outcome">${[
      ["all", "All outcomes"],
      ["late", "Late only"],
      ["severe", "More than 7 days late"],
      ["on_time", "On time"],
      ["excluded", "Excluded from late rate"],
    ]
      .map(
        ([key, label]) =>
          `<option value="${key}" ${outcome === key ? "selected" : ""}>${label}</option>`,
      )
      .join(
        "",
      )}</select></label><label>Find an order by its source ID<input id="search" value="${esc(search)}" placeholder="Paste a full or partial order ID"></label><button id="searchOrders">Search orders</button><button id="exportOrders">Export matching orders CSV</button></div><p>${fmt(list.length)} matching ${list.length === 1 ? "order" : "orders"} · Page ${total ? page + 1 : 0} of ${total}</p>` +
      (list.length
        ? '<div class="evidence-grid">' +
          list
            .slice(page * pageSize, page * pageSize + pageSize)
            .map(
              (x) =>
                `<article class="evidence-card"><div class="row"><h3>Purchased ${esc(readableDate(x.order_purchase_timestamp))}</h3><span class="outcome-pill ${x.late ? "pill-late" : ""}">${x.eligible ? (x.late ? x.days_late + " days late" : "On time") : "Excluded"}</span></div><p class="order-place">${esc(stateName(x.customer_state))}</p><p>${esc(pretty(x.category))} · ${x.item_count} item(s) · ${esc(sellerName(x.seller_id))}</p><p>${x.eligible ? "Promised " + esc(readableDate(x.order_estimated_delivery_date)) + " · Delivered " + esc(readableDate(x.order_delivered_customer_date)) : esc(x.eligibility_reason)}</p><div class="row"><strong>${money(x.merchandise_cents / 100)} merchandise</strong><button data-order="${x.order_id}">View delivery timeline</button></div><details><summary>Source identifiers</summary><p>Order: <code>${esc(x.order_id)}</code><br>Seller: <code>${esc(x.seller_id || "No single-seller attribution")}</code></p></details></article>`,
            )
            .join("") +
          "</div>"
        : empty("No orders match. Clear the search or broaden your filters.")) +
      `<div class="row"><button id="prev" ${page === 0 ? "disabled" : ""}>Previous</button><button id="next" ${page + 1 >= total ? "disabled" : ""}>Next</button></div><div id="timeline" aria-live="polite" tabindex="-1"></div>`,
  );
}

function qualityDetailsView() {
  let v = validation,
    p = v.priority,
    b = v.volume_baseline;
  return (
    panel(
      "Data quality & metric contract",
      "<p>99,441 source orders; unique order and dimension keys checked at build time. Full source coverage includes sparse 2016 opening months and immature 2018 closing months.</p><p>Eligible delivery comparison requires delivered status, valid purchase/delivery/promise timestamps and no delivery/promise before purchase. Late means actual calendar date after promised calendar date. No timezone conversion or outcome imputation.</p>" +
        table(
          ["Exception", "Count"],
          Object.entries(quality.chronology).map(
            ([k, n]) =>
              `<tr><td>${esc(k.replaceAll("_", " "))}</td><td>${fmt(n)}</td></tr>`,
          ),
        ) +
        "<p>Reviews use one deterministic latest-answer record per order, then creation time and ID; exact ties use score/title/message. Missing or invalid scores are excluded from review denominators. Multi-category orders retain a separate category. Missing dimensions remain Unknown.</p>",
    ) +
    panel(
      "Missingness, exclusions and attribution",
      "<p>Source timestamp missingness and review ambiguity below refer to the full snapshot, independently of screen filters.</p>" +
        table(
          ["Source timestamp", "Missing / source orders"],
          Object.entries(quality.orders.missing)
            .filter(
              ([key]) =>
                key.includes("timestamp") ||
                key.endsWith("_date") ||
                key === "order_approved_at",
            )
            .map(
              ([key, n]) =>
                `<tr><td>${esc(key)}</td><td>${fmt(n)} / ${fmt(quality.orders.rows)}</td></tr>`,
            ),
        ) +
        table(
          ["Review audit", "Count"],
          Object.entries(quality.review_ambiguity).map(
            ([key, n]) =>
              `<tr><td>${esc(key.replaceAll("_", " "))}</td><td>${fmt(n)}</td></tr>`,
          ),
        ) +
        "<h3>Current filtered exclusions</h3>" +
        table(
          ["Reason", "Orders"],
          [...groups(filtered, (r) => r.eligibility_reason)].map(
            ([key, rs]) =>
              `<tr><td>${esc(key)}</td><td>${fmt(rs.length)}</td></tr>`,
          ),
        ) +
        `<p>Filtered attribution: ${fmt(filtered.filter((r) => r.seller_count > 1).length)} multi-seller orders; ${fmt(filtered.filter((r) => r.seller_count === 0).length)} orders without items; ${fmt(filtered.filter((r) => r.category_count > 1).length)} multi-category orders. These remain in overall metrics where eligible.</p>`,
    )
  );
}

function validationDetailsView() {
  let v = validation,
    p = v.priority,
    b = v.volume_baseline;
  return panel(
    "Frozen later-period validation",
    `<p class="note">This fixed validation report is independent of the current screen filters. Exploration: 2017; outcome cutoff: 1 February 2018; validation: February–June 2018. Top ten single-seller sellers, minimum 50 earlier eligible visible outcomes. This seller-level study is separate from the interactive seller–destination queue.</p><p>Later evaluation population: ${fmt(v.validation_population.late)} late / ${fmt(v.validation_population.eligible)} eligible single-seller completed orders. Coverage uses all ${fmt(v.validation_population.late)} later late orders as denominator.</p>` +
      table(
        [
          "Selection",
          "Supported later (n ≥ 50)",
          "Later late coverage",
          "Later late / eligible",
          "Later late-rate 95% Wilson interval",
        ],
        [
          ["Earlier late count", p],
          ["Earlier order volume", b],
        ].map(
          ([label, r]) =>
            `<tr><td>${label}</td><td>${r.supported_later} / 10</td><td>${pct(r.later_late_share)}</td><td>${fmt(r.later_late_covered)} / ${fmt(r.later_eligible)} (${pct(r.later_eligible ? r.later_late_covered / r.later_eligible : null)})</td><td>${pct(r.later_interval[0])}–${pct(r.later_interval[1])}</td></tr>`,
        ),
      ) +
      `<p>Selection overlap: ${v.selection_overlap}/10. Earlier orders unresolved or not delivered by cutoff: ${fmt(v.earlier_unresolved_or_not_delivered_by_cutoff)}. Reviews do not influence selection. Current-status data cannot reconstruct all historical status transitions. Intervals are descriptive and do not adjust for seller dependence or selection.</p><h3>Maturity-buffer sensitivity</h3>` +
      table(
        [
          "Nominal buffer",
          "Final purchase month",
          "Late / eligible",
          "Late rate",
        ],
        v.buffer_sensitivity.map(
          (x) =>
            `<tr><td>${x.buffer_days} days</td><td>${x.last_purchase_month}</td><td>${fmt(x.late)} / ${fmt(x.eligible)}</td><td>${pct(x.late_rate)}</td></tr>`,
        ),
      ) +
      "<p>The nominal observation boundary is 1 September 2018; the source extraction timestamp is undocumented. Buffers omit complete closing purchase months. Persistence is not evidence that an intervention would work.</p><details><summary>Individual frozen seller results</summary>" +
      table(
        [
          "Seller",
          "Earlier late / n",
          "Later late / n",
          "Later late rate · 95% Wilson",
        ],
        p.segments.map(
          (x) =>
            `<tr><td><code>${x.seller_id}</code></td><td>${x.earlier_late} / ${x.earlier_n}</td><td>${x.later_late} / ${x.later_n}</td><td>${pct(x.later_rate)} · ${pct(x.later_interval[0])}–${pct(x.later_interval[1])}</td></tr>`,
        ),
      ) +
      "</details>",
  );
}
function csv(name, data) {
  if (!data.length) {
    $("#status").textContent = "No records to export.";
    return;
  }
  const keys = Object.keys(data[0]),
    cell = (v) => '"' + String(v ?? "").replaceAll('"', '""') + '"';
  const blob = new Blob(
    [
      "\uFEFF" +
        [keys, ...data.map((r) => keys.map((k) => r[k]))]
          .map((r) => r.map(cell).join(","))
          .join("\r\n"),
    ],
    { type: "text/csv;charset=utf-8" },
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function render() {
  if (!meta || loading) return;
  const route = readRoute().route;
  const descriptor = routeInfo[route] || routeInfo.overview;
  document.querySelector("h1").textContent = descriptor.title;
  document.querySelector(".intro-description").textContent =
    descriptor.description;
  document.title = descriptor.label + " · DispatchLens";
  document.querySelectorAll("nav a").forEach((a) => {
    const selected = a.dataset.route === route;
    a.classList.toggle("active", selected);
    if (selected) {
      a.setAttribute("aria-current", "page");
      const group = a.closest("details.nav-group");
      if (group) group.open = true;
    }
    else a.removeAttribute("aria-current");
    a.href = routeURL(a.dataset.route);
  });
  document.querySelector(".intro a").href = routeURL("quality");
  drilldowns = [];
  $("#content").innerHTML = (
    {
      overview,
      investigate: delayView,
      sellers: sellerView,
      geography: geographyView,
      products: productView,
      experience: experienceView,
      queue: queueView,
      orders: orderView,
      quality: qualityView,
      validation: validationView,
    }[route] || overview
  )();
  document.querySelectorAll('[data-comparison-key]').forEach(workspace => {
    const inspect = event => {
      const bar = event.target.closest?.('[data-comparison-detail]');
      if (!bar) return;
      const readout = workspace.querySelector('.comparison-readout');
      if (readout) readout.textContent = bar.dataset.comparisonDetail;
    };
    workspace.addEventListener('mouseover', inspect);
    workspace.addEventListener('focusin', inspect);
    workspace.addEventListener('pointerdown', inspect);
  });
  document.querySelectorAll('[data-comparison-count], [data-comparison-option]').forEach(input => {
    input.addEventListener('input', () => {
      const figure=input.closest('[data-comparison-key]'), key=figure.dataset.comparisonKey;
      if(input.dataset.comparisonOption) {
        comparisonOptions[key]={...comparisonOptions[key],[input.dataset.comparisonOption]:input.value};
      } else comparisonCounts[key]=Number(input.value);
      const config={customer_state:[stateName,'States'],seller_id:[sellerName,'Sellers'],category:[pretty,'Categories']}[key];
      const template=document.createElement('template');
      template.innerHTML=allGroupChart(key,...config);
      figure.querySelector('[data-comparison-body]').innerHTML=template.content.querySelector('[data-comparison-body]').innerHTML;
      const fresh=template.content.querySelector('[data-comparison-count]'), slider=figure.querySelector('[data-comparison-count]');
      slider.max=fresh.max; slider.value=fresh.value; slider.disabled=fresh.disabled;
      figure.querySelector('output').textContent=template.content.querySelector('output').textContent;
    });
  });
  $("#outcome")?.addEventListener("change", (e) => {
    outcome = e.target.value;
    page = 0;
    writeRoute("orders");
    render();
  });
  document.querySelectorAll("[data-drill]").forEach(
    (b) =>
      (b.onclick = () => {
        const spec = drilldowns[Number(b.dataset.drill)];
        applyDrill(spec);
      }),
  );
  document
    .querySelectorAll("[data-export-context]")
    .forEach(
      (b) =>
        (b.onclick = () =>
          csv(
            "dispatchlens-" + b.dataset.exportContext + ".csv",
            contextExport(b.dataset.exportContext),
          )),
    );
  const runSearch = () => {
    search = $("#search").value;
    page = 0;
    writeRoute("orders");
    render();
  };
  $("#searchOrders")?.addEventListener("click", runSearch);
  $("#search")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") runSearch();
  });
  $("#prev")?.addEventListener("click", () => {
    page--;
    render();
  });
  $("#next")?.addEventListener("click", () => {
    page++;
    render();
  });
  $("#exportOrders")?.addEventListener("click", () =>
    csv(
      "dispatchlens-orders.csv",
      matching().map((r) => ({
        ...r,
        customer_state_name: stateName(r.customer_state),
        seller_reference: sellerName(r.seller_id),
        seller_state_name: stateName(r.seller_state),
      })),
    ),
  );
  $("#exportQueue")?.addEventListener("click", () =>
    csv(
      "dispatchlens-queue.csv",
      queue.map((x) => ({
        segment: x.id,
        segment_name: segmentLabel(x.id),
        seller_reference: sellerName(x.rs[0].seller_id),
        late_orders: x.s.k,
        eligible: x.s.n,
        late_rate: x.s.rate,
        wilson_low: x.ci[0],
        wilson_high: x.ci[1],
        peer_late: x.p.k,
        peer_n: x.p.n,
        rate_difference: x.diff,
      })),
    ),
  );
  document.querySelectorAll("[data-segment]").forEach(
    (b) =>
      (b.onclick = () => {
        const x = queue[+b.dataset.segment];
        applyDrill({
          route: "orders",
          seller: x.rs[0].seller_id,
          state: x.rs[0].customer_state,
          outcome: "late",
        });
      }),
  );
  document.querySelectorAll("[data-order]").forEach(
    (b) =>
      (b.onclick = () => {
        const x = filtered.find((r) => r.order_id === b.dataset.order);
        $("#timeline").innerHTML =
          `<h3>Delivery to ${esc(stateName(x.customer_state))} · purchased ${esc(readableDate(x.order_purchase_timestamp))}</h3><details><summary>Source order ID</summary><code>${esc(x.order_id)}</code></details><div class="timeline">` +
          [
            ["Purchased", "order_purchase_timestamp"],
            ["Approved", "order_approved_at"],
            ["Carrier handoff", "order_delivered_carrier_date"],
            ["Promised", "order_estimated_delivery_date"],
            ["Delivered", "order_delivered_customer_date"],
          ]
            .map(
              ([label, key]) =>
                `<p><strong>${label}</strong> · ${esc(x[key] || "Missing")}</p>`,
            )
            .join("") +
          `</div><p>${esc(x.eligibility_reason)}. ${x.eligible ? `Calendar-date lateness: ${x.days_late} days.` : ""} Pre-handoff: ${fmt(x.pre_days)} days; post-handoff: ${fmt(x.post_days)} days. Null durations indicate missing or reversed chronology. ${x.seller_count} seller(s); ${x.category_count} category/categories; ${x.review_count} review record(s).</p>`;
        $("#timeline").innerHTML +=
          panel(
            "Order context",
            table(
              ["Recorded measure", "Value"],
              [
                ["Product category", pretty(x.category)],
                ["Merchandise value", money(x.merchandise_cents / 100)],
                ["Freight charge", money(x.freight_cents / 100)],
                [
                  "Recorded item weight",
                  x.total_weight_kg == null
                    ? "Unavailable: one or more items lack positive weight"
                    : fmt(x.total_weight_kg) +
                      " kg across " +
                      x.item_count +
                      " item(s)",
                ],
                [
                  "Purchase-to-promise lead time",
                  fmt(x.promised_days) + " calendar days",
                ],
                [
                  "Selected review score",
                  x.review_score == null
                    ? "No valid selected review"
                    : x.review_score + " / 5",
                ],
                [
                  "Review answer timing",
                  x.review_after_delivery_days == null
                    ? "Unknown"
                    : fmt(Math.abs(x.review_after_delivery_days)) +
                      " elapsed days " +
                      (x.review_after_delivery_days < 0
                        ? "before"
                        : "after/on") +
                      " delivery",
                ],
              ].map(
                ([label, value]) =>
                  `<tr><td>${esc(label)}</td><td>${esc(value)}</td></tr>`,
              ),
            ),
          ) +
          '<p class="note">Recorded charges are not profit or logistics cost. Product weight is a source attribute, not measured shipment weight. Review timing does not identify the cause of a score.</p>';
        $("#timeline").focus({ preventScroll: true });
        $("#timeline").scrollIntoView({ behavior: "smooth" });
      }),
  );
}
function focusPage() {
  document.querySelector("#navigation-toggle")?.setAttribute("aria-expanded", "false");
  document.querySelector("h1")?.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "instant" });
}
async function loadMonth(month) {
  if (!cache.has(month)) {
    const task = fetchJSON(month + ".json")
      .then((data) => {
        if (
          !Array.isArray(data) ||
          data.some((record) => record.length !== meta.fields.length)
        )
          throw Error("Data schema mismatch. Rebuild the app data and reload.");
        return data.map((values) =>
          Object.fromEntries(meta.fields.map((f, i) => [f, values[i]])),
        );
      })
      .catch((error) => {
        cache.delete(month);
        throw error;
      });
    cache.set(month, task);
  }
  return cache.get(month);
}
async function apply(options = {}) {
  const token = ++generation;
  try {
    const next = options.filters || readControls();
    validateFilters(next);
    loading = true;
    $("#apply").disabled = true;
    $("#content").setAttribute("aria-busy", "true");
    $("#status").textContent = "Loading selected purchase cohorts…";
    const months = meta.months.filter((m) => m >= next.start && m <= next.end);
    const loaded = await Promise.all(months.map(loadMonth));
    if (token !== generation) return;
    rows = loaded.flat();
    applied = Object.freeze({ ...next });
    filtered = Analytics.filterRows(rows, applied);
    page = 0;
    if (options.resetSearch) {
      search = "";
      outcome = "all";
    }
    syncControls(applied);
    loading = false;
    if (options.updateURL !== false)
      writeRoute(options.route || readRoute().route, options.pushHistory);
    $("#status").textContent =
      `${fmt(filtered.length)} orders · Purchase cohorts ${readableMonth(applied.start)} through ${readableMonth(applied.end)} · ${applied.category ? pretty(applied.category) : "All categories"}${applied.state ? " · Customer state: " + stateName(applied.state) : ""}${applied.seller ? " · " + sellerName(applied.seller) : ""}`;
    render();
    if (options.focusPage) focusPage();
  } catch (error) {
    if (token === generation) {
      loading = false;
      $("#status").textContent = error.message;
    }
  } finally {
    if (token === generation) {
      $("#apply").disabled = false;
      $("#content").setAttribute("aria-busy", "false");
    }
  }
}
(async () => {
  const menu = document.querySelector("#navigation-toggle");
  menu.onclick = () => menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") !== "true"));
  document.querySelector(".skip-link").onclick = (event) => {
    event.preventDefault();
    document.querySelector("main").focus();
    document.querySelector("main").scrollIntoView();
  };
  try {
    [meta, quality, validation] = await Promise.all(
      ["metadata.json", "quality.json", "validation.json"].map(fetchJSON),
    );
    if (meta.schema_version !== 2)
      throw Error("Rebuild required: incompatible data catalogue.");
    $("#state").innerHTML =
      '<option value="">All states</option>' +
      meta.states
        .slice()
        .sort((a, b) => stateName(a).localeCompare(stateName(b)))
        .map(
          (state) =>
            `<option value="${esc(state)}">${esc(stateName(state))}</option>`,
        )
        .join("");
    $("#category").innerHTML =
      '<option value="">All categories</option>' +
      meta.categories
        .map(
          (category) =>
            `<option value="${esc(category)}">${esc(pretty(category))}</option>`,
        )
        .join("");
    $("#seller").innerHTML =
      '<option value="">All sellers</option>' +
      meta.sellers
        .map((id) => `<option value="${id}">${esc(sellerName(id))}</option>`)
        .join("");
    $("#apply").onclick = () => apply({ resetSearch: true });
    $("#reset").onclick = () => {
      syncControls(defaultFilters());
      apply({ resetSearch: true, route: readRoute().route });
    };
    document.querySelector(".filters").addEventListener("change", () => {
      $("#status").textContent =
        "Filters changed. Apply filters to update the analysis.";
    });
    document.querySelector(".filters").addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        apply({ resetSearch: true });
      }
    });
    window.addEventListener("hashchange", async () => {
      const location = readRoute();
      search = location.search;
      outcome = location.outcome;
      syncControls(location.filters);
      await apply({ filters: location.filters, updateURL: false, focusPage: true });
    });
    const initial = readRoute();
    search = initial.search;
    outcome = initial.outcome;
    syncControls(initial.filters);
    await apply({ filters: initial.filters, updateURL: false });
  } catch (error) {
    $("#status").textContent =
      "Data unavailable. Serve the dist folder over HTTP after rebuilding. " +
      error.message;
  }
})();
