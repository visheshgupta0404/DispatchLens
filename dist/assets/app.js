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
  generation = 0;
const fetchJSON = async (p) => {
  const r = await fetch("data/" + p);
  if (!r.ok) throw Error("Could not load " + p);
  return r.json();
};
function q(v, p) {
  v = v.filter((x) => x != null).sort((a, b) => a - b);
  if (!v.length) return null;
  let i = (v.length - 1) * p,
    l = Math.floor(i);
  return v[l] + (v[Math.min(l + 1, v.length - 1)] - v[l]) * (i - l);
}
function wilson(k, n) {
  if (!n) return [null, null];
  const z = 1.95996398454,
    p = k / n,
    d = 1 + (z * z) / n,
    m = (p + (z * z) / (2 * n)) / d,
    h = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d;
  return [m - h, m + h];
}
function stats(rs) {
  const e = rs.filter((x) => x.eligible),
    l = e.filter((x) => x.late);
  return {
    n: e.length,
    k: l.length,
    rate: e.length ? l.length / e.length : null,
    median: q(
      l.map((x) => x.days_late),
      0.5,
    ),
    excluded: rs.length - e.length,
    cents: l.reduce((a, x) => a + x.merchandise_cents, 0),
  };
}
function table(headers, body) {
  return (
    '<div class="table-wrap"><table><thead><tr>' +
    headers.map((h) => '<th scope="col">' + h + "</th>").join("") +
    "</tr></thead><tbody>" +
    body.join("") +
    "</tbody></table></div>"
  );
}
function groups(rs, key) {
  const m = new Map();
  rs.forEach((r) => {
    const k = key(r);
    if (!m.has(k)) m.set(k, []);
    m.get(k).push(r);
  });
  return m;
}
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
  const s = stats(filtered);
  let m = groups(filtered, (x) => x.purchase_month);
  return (
    '<div class="cards">' +
    card(
      "Eligible completed orders",
      fmt(s.n),
      `${fmt(s.excluded)} excluded of ${fmt(filtered.length)} orders`,
    ) +
    card("Late rate", pct(s.rate), `${fmt(s.k)} late / ${fmt(s.n)} eligible`) +
    card(
      "Median lateness",
      fmt(s.median) + " days",
      "Among late eligible orders · calendar days",
    ) +
    card(
      "Merchandise on late orders",
      "BRL " + fmt(s.cents / 100),
      "Item prices only · not lost revenue",
    ) +
    "</div>" +
    panel(
      "Delivery promises over time",
      "<p>Late rate by purchase month. Each bar uses its own eligible completed-order denominator.</p>" +
        [...m]
          .sort()
          .map(([month, rs]) => {
            let t = stats(rs);
            return `<div class="bar-row"><span>${month}</span><div class="bar-track"><div class="bar" style="width:${Math.min(100, (t.rate || 0) * 400)}%"></div></div><span>${pct(t.rate)} · ${fmt(t.k)}/${fmt(t.n)}</span></div>`;
          })
          .join("") +
        '<p class="note">Bar scale: full width = 25% late. Promise-day delivery is on time. Historical closing cohorts may be immature; default analysis ends June 2018.</p>',
    ) +
    panel("Where elapsed time accumulates", duration(filtered))
  );
}
function segments(key) {
  const e = filtered.filter((x) => x.eligible && x.seller_count === 1),
    peerRows = rows.filter(
      (x) =>
        x.eligible &&
        x.seller_count === 1 &&
        (!$("#state").value || x.customer_state === $("#state").value),
    ),
    min = Math.max(1, Number($("#minimum").value) || 50),
    dest = new Map(),
    origin = new Map();
  for (const r of peerRows) {
    for (const [map, k] of [
      [dest, r.customer_state],
      [origin, r.seller_state + " → " + r.customer_state],
    ]) {
      if (!map.has(k)) map.set(k, { n: 0, k: 0 });
      map.get(k).n++;
      map.get(k).k += r.late;
    }
  }
  return [...groups(e, key)]
    .map(([id, rs]) => {
      const s = stats(rs),
        state = rs[0].customer_state,
        all = dest.get(state),
        exclude = key === sellerKey ? s : origin.get(id),
        p = { n: all.n - exclude.n, k: all.k - exclude.k };
      p.rate = p.n ? p.k / p.n : null;
      const ci = wilson(s.k, s.n);
      return { id, rs, s, p, ci, diff: p.n ? s.rate - p.rate : null };
    })
    .filter((x) => x.s.n >= min)
    .sort((a, b) => b.s.k - a.s.k || a.id.localeCompare(b.id));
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
          `<tr><td><code>${esc(x.id)}</code></td><td>${fmt(x.s.k)} / ${fmt(x.s.n)}</td><td>${pct(x.s.rate)}<br>${pct(x.ci[0])}–${pct(x.ci[1])}</td><td>${fmt(x.p.k)} / ${fmt(x.p.n)}</td><td>${x.diff == null ? "—" : (100 * x.diff).toFixed(1) + " pp"}</td><td>${x.s.n < 50 ? "Small focal sample · " : ""}${x.p.n < 50 ? "Weak peer support" : "Same-destination peers"}${actions ? `<br><button data-segment="${i}">Inspect orders</button>` : ""}</td></tr>`,
      ),
  );
}
function investigate() {
  const e = filtered.filter((x) => x.eligible);
  return (
    panel(
      "Before and after carrier handoff",
      '<p>Each duration has independent timestamp and chronology eligibility. Durations do not identify responsibility.</p><div class="grid2"><div><h3>Late orders</h3>' +
        duration(e.filter((x) => x.late)) +
        "</div><div><h3>On-time orders</h3>" +
        duration(e.filter((x) => !x.late)) +
        "</div></div>",
    ) +
    panel(
      "Seller → destination comparisons",
      "<p>Single-seller eligible orders only. Peers share destination and filtered period, excluding the focal seller. Category mix and purchase-month mix may differ. " +
        fmt(filtered.filter((x) => x.seller_count > 1).length) +
        " multi-seller orders excluded. Showing up to 100 qualifying segments.</p>" +
        segmentTable(segments(sellerKey)),
    ) +
    panel(
      "Seller-state → customer-state segments",
      "<p>State pairs are geographic segments, not observed carrier routes. Peers exclude the focal origin state.</p>" +
        segmentTable(segments(geoKey)),
    )
  );
}
function queueView() {
  queue = segments(sellerKey);
  return (
    panel(
      "Investigation queue",
      '<div class="row"><p>Ranked by observed late-order count. Minimum volume is a disclosed project policy, not an industry standard.</p><button id="exportQueue">Export queue CSV</button></div>' +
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
          return `<p><strong>${esc(x.id)}</strong>: median pre-handoff ${fmt(pre)} days, post-handoff ${fmt(post)} days among ${fmt(late.length)} late orders (pre n=${fmt(late.filter((r) => r.pre_days != null).length)}, post n=${fmt(late.filter((r) => r.post_days != null).length)}), with independent eligibility. Review processing/handoff practices and transport timing/promises alongside the order evidence. ${x.p.n < 50 ? "Collect more peer evidence before drawing comparisons." : ""}</p>`;
        })
        .join("") +
        '<p class="note">These are investigation proposals. Ranking does not prove excess risk, fault, avoidable delays or financial benefit.</p>',
    )
  );
}
function matching() {
  const term = search.trim().toLowerCase();
  return filtered.filter(
    (x) => !term || x.order_id.toLowerCase().includes(term),
  );
}
function orderView() {
  const list = matching(),
    total = Math.ceil(list.length / 25);
  page = Math.max(0, Math.min(page, total - 1));
  return panel(
    "Order evidence",
    `<div class="row"><label>Search order ID<input id="search" value="${esc(search)}" placeholder="Full or partial order ID"></label><button id="searchOrders">Search orders</button><button id="exportOrders">Export matching orders CSV</button></div><p>${fmt(list.length)} matching orders · Page ${total ? page + 1 : 0} of ${total}</p>` +
      (list.length ? "" : '<p class="empty">No orders match this search and filter combination. Clear the order ID or broaden the purchase months, state or seller filters.</p>') +
      table(
        [
          "Order / purchase",
          "Destination / seller",
          "Outcome",
          "Quality / evidence",
        ],
        list
          .slice(page * 25, page * 25 + 25)
          .map(
            (x) =>
              `<tr><td><code>${esc(x.order_id)}</code><br>${esc(x.order_purchase_timestamp)}</td><td>${esc(x.customer_state)}<br><code>${esc(x.seller_id || "Unknown / multiple sellers")}</code></td><td>${x.eligible ? `<span class="${x.late ? "late" : ""}">${x.late ? "Late " + x.days_late + " days" : "On time"}</span>` : esc(x.eligibility_reason)}</td><td>${x.seller_count} seller(s) · ${x.item_count} item(s)<br><button data-order="${x.order_id}">View timeline</button></td></tr>`,
          ),
      ) +
      `<div class="row"><button id="prev" ${page === 0 ? "disabled" : ""}>Previous</button><button id="next" ${page + 1 >= total ? "disabled" : ""}>Next</button></div><div id="timeline"></div>`,
  );
}
function qualityView() {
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
    ) +
    panel(
      "Review association",
      table(
        [
          "Outcome",
          "Low scores (1–2) / valid selected reviews",
          "Low review rate",
          "Review coverage",
        ],
        [true, false].map((late) => {
          const rs = filtered.filter(
              (x) => x.eligible && Boolean(x.late) === late,
            ),
            reviews = rs.filter((x) => x.review_score != null),
            low = reviews.filter((x) => x.review_score <= 2);
          return `<tr><td>${late ? "Late" : "On time"}</td><td>${fmt(low.length)} / ${fmt(reviews.length)}</td><td>${pct(reviews.length ? low.length / reviews.length : null)}</td><td>${fmt(reviews.length)} / ${fmt(rs.length)}</td></tr>`;
        }),
      ),
    ) +
    panel(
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
              `<tr><td>${label}</td><td>${r.supported_later} / 10</td><td>${pct(r.later_late_share)}</td><td>${fmt(r.later_late_covered)} / ${fmt(r.later_eligible)} (${pct(r.later_eligible ? r.later_late_covered/r.later_eligible : null)})</td><td>${pct(r.later_interval[0])}–${pct(r.later_interval[1])}</td></tr>`,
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
          ["Seller", "Earlier late / n", "Later late / n", "Later late rate · 95% Wilson"],
          p.segments.map(
            (x) =>
              `<tr><td><code>${x.seller_id}</code></td><td>${x.earlier_late} / ${x.earlier_n}</td><td>${x.later_late} / ${x.later_n}</td><td>${pct(x.later_rate)} · ${pct(x.later_interval[0])}–${pct(x.later_interval[1])}</td></tr>`,
          ),
        ) +
        "</details>",
    )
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
  if (!meta) return;
  const route = location.hash.slice(1) || "overview";
  document
    .querySelectorAll("nav a")
    .forEach((a) => a.classList.toggle("active", a.hash === "#" + route));
  $("#content").innerHTML = (
    {
      overview,
      investigate,
      queue: queueView,
      orders: orderView,
      quality: qualityView,
    }[route] || overview
  )();
  $("#search")?.addEventListener("change", (e) => {
    search = e.target.value;
    page = 0;
    render();
  });
  const runSearch = () => {
    search = $("#search").value;
    page = 0;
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
    csv("dispatchlens-orders.csv", matching()),
  );
  $("#exportQueue")?.addEventListener("click", () =>
    csv(
      "dispatchlens-queue.csv",
      queue.map((x) => ({
        segment: x.id,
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
        $("#seller").value = x.rs[0].seller_id;
        $("#state").value = x.rs[0].customer_state;
        location.hash = "orders";
        apply();
      }),
  );
  document.querySelectorAll("[data-order]").forEach(
    (b) =>
      (b.onclick = () => {
        const x = filtered.find((r) => r.order_id === b.dataset.order);
        $("#timeline").innerHTML =
          `<h3>Order ${esc(x.order_id)}</h3><div class="timeline">` +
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
        $("#timeline").scrollIntoView({ behavior: "smooth" });
      }),
  );
}
async function apply() {
  const token = ++generation;
  try {
    const start = $("#start").value,
      end = $("#end").value;
    if (!start || !end || start > end)
      throw Error("Choose a valid month range.");
    $("#status").textContent = "Loading selected purchase cohorts…";
    $("#apply").disabled = true;
    const months = meta.months.filter((m) => m >= start && m <= end);
    await Promise.all(
      months.map(async (m) => {
        if (!cache.has(m)) {
          const a = await fetchJSON(m + ".json");
          cache.set(
            m,
            a.map((values) =>
              Object.fromEntries(meta.fields.map((f, i) => [f, values[i]])),
            ),
          );
        }
      }),
    );
    if (token !== generation) return;
    rows = months.flatMap((m) => cache.get(m));
    filtered = rows.filter(
      (x) =>
        (!$("#state").value || x.customer_state === $("#state").value) &&
        (!$("#seller").value || x.seller_id === $("#seller").value),
    );
    page = 0;
    $("#status").textContent =
      `${fmt(filtered.length)} orders · Purchase cohorts ${start} through ${end} · Single-seller attribution when a seller is selected`;
    render();
  } catch (e) {
    $("#status").textContent = e.message;
  } finally {
    if (token === generation) $("#apply").disabled = false;
  }
}
(async () => {
  try {
    [meta, quality, validation] = await Promise.all(
      ["metadata.json", "quality.json", "validation.json"].map(fetchJSON),
    );
    $("#state").innerHTML +=
      "<option>" + meta.states.join("</option><option>") + "</option>";
    $("#sellers").innerHTML = meta.sellers
      .map((s) => `<option value="${s}"></option>`)
      .join("");
    $("#apply").onclick = apply;
    window.addEventListener("hashchange", render);
    await apply();
  } catch (e) {
    $("#status").textContent =
      "Data unavailable. Serve the dist folder over HTTP after rebuilding. " +
      e.message;
  }
})();
