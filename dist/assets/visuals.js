/* Charts lead each page; precise source tables remain optional evidence. */
let sellerLabelCache = null,
  sellerLabelSource = null;
function sellerName(id) {
  if (!id) return "No single-seller attribution";
  if (sellerLabelSource !== meta?.sellers) {
    sellerLabelSource = meta?.sellers;
    sellerLabelCache = new Map(
      (sellerLabelSource || []).map((key, index) => [
        key,
        "Seller " + String(index + 1).padStart(4, "0"),
      ]),
    );
  }
  return sellerLabelCache.get(id) || "Unknown seller";
}
function readableMonth(value) {
  const match = /^(\d{4})-(\d{2})$/.exec(value);
  return match
    ? new Date(Date.UTC(+match[1], +match[2] - 1, 1)).toLocaleDateString(
        "en-IN",
        { month: "short", year: "numeric", timeZone: "UTC" },
      )
    : String(value);
}
function readableDate(value) {
  if (!value) return "date unavailable";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  return match
    ? new Date(
        Date.UTC(+match[1], +match[2] - 1, +match[3]),
      ).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : String(value);
}
function detailPanel(label, html) {
  return `<details class="deep-details"><summary>${esc(label)}</summary><div>${html}</div></details>`;
}
function chartRows(
  title,
  entries,
  { unit = "orders", maximum = null, format = fmt, color = "teal" } = {},
) {
  const valid = entries.filter(
      (e) => e.value != null && Number.isFinite(e.value) && e.value >= 0,
    ),
    max = maximum ?? Math.max(0, ...valid.map((e) => e.value));
  if (!valid.length)
    return empty("No usable data for this chart under the current filters.");
  return `<figure class="data-chart" aria-label="${esc(title)}"><figcaption>${esc(title)}</figcaption><p class="chart-scale">Common scale: 0–${esc(format(max))}${unit ? " " + esc(unit) : ""}. Values and sample sizes are written beside every bar.</p><div class="chart-axis"><span>0</span><span>${esc(format(max))}</span></div>${entries
    .map((e) => {
      const has = e.value != null && Number.isFinite(e.value) && e.value >= 0,
        width = has && max > 0 ? Math.min(100, (100 * e.value) / max) : 0;
      return `<div class="chart-row"><div class="chart-heading"><strong>${esc(e.label)}</strong><span>${has ? esc(format(e.value)) : "Unavailable"} ${esc(e.unit ?? unit)}</span></div><div class="chart-track" aria-hidden="true"><span class="chart-fill ${esc(e.color || color)}" style="width:${width}%"></span></div><div class="chart-foot"><small>${esc(e.note || "")}</small>${e.action ? drill(e.action.label, e.action.spec) : ""}</div></div>`;
    })
    .join("")}</figure>`;
}
function severityTable(rows) {
  const bands = Analytics.severity(rows),
    n = bands[0]?.denominator || 0;
  if (!n) return empty("No eligible delivery outcomes.");
  const colors = ["#117d73", "#d18b20", "#be6c16", "#b9462d", "#943b51"];
  return (
    `<figure class="data-chart" aria-label="Delivery outcome breakdown"><figcaption>How often did orders arrive late?</figcaption><div class="outcome-stack" aria-hidden="true">${bands.map((b, i) => `<span style="width:${(100 * b.n) / n}%;background:${colors[i]}"></span>`).join("")}</div><div class="outcome-legend">${bands.map((b, i) => `<div><span class="legend-dot" style="background:${colors[i]}"></span><span>${esc(b.label)}</span><strong>${fmt(b.n)} <small>(${pct(b.n / n)})</small></strong></div>`).join("")}</div><p>${fmt(n)} eligible completed orders. The segments sum to 100%.</p></figure>` +
    detailPanel("Exact outcome counts", severityTableDetails(rows))
  );
}
function trendView() {
  const data = Analytics.grouped(filtered, (r) => r.purchase_month, 0).sort(
    (a, b) => a.id.localeCompare(b.id),
  );
  if (!data.some((x) => x.s.n))
    return panel(
      "Delivery performance over time",
      empty("No eligible monthly comparisons."),
    );
  const w = 900,
    h = 300,
    pad = 65,
    max = Math.max(0.1, Math.ceil(Math.max(...data.map((x) => x.s.rate || 0)) / 0.05) * 0.05),
    x = (i) => pad + (i * (w - 2 * pad)) / Math.max(1, data.length - 1),
    y = (r) => h - pad - (r / max) * (h - 2 * pad),
    points = data.map((r, i) =>
      r.s.rate == null ? null : { ...r, index: i, x: x(i), y: y(r.s.rate) },
    ),
    paths = [];
  let current = [];
  for (const point of points) {
    if (!point) {
      if (current.length) paths.push(current);
      current = [];
    } else current.push(point);
  }
  if (current.length) paths.push(current);
  const peak = points.filter((p) => p && p.s.n >= applied.minimum).sort((a,b) => b.s.rate - a.s.rate || a.id.localeCompare(b.id))[0];
  const peakLabel = peak ? `<line x1="${peak.x}" x2="${peak.x}" y1="${peak.y}" y2="${h-pad}" stroke="#b97c20" stroke-dasharray="5 5"/><circle cx="${peak.x}" cy="${peak.y}" r="7" fill="#b87916"/><text x="${peak.x}" y="${peak.y-18}" text-anchor="${peak.x > w/2 ? "end" : "start"}" class="peak-label">${esc(readableMonth(peak.id))} · ${pct(peak.s.rate)}</text>` : "";
  const takeaway = peak ? `<p class="trend-takeaway"><strong>Highest observed late rate: ${esc(readableMonth(peak.id))}.</strong> About ${fmt(100*peak.s.rate)} out of every 100 eligible orders arrived late (${fmt(peak.s.k)} / ${fmt(peak.s.n)} orders).</p>` : '<p>No month meets the selected minimum for a highest-month comparison.</p>';
  const svg = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Monthly late rate by purchase month"><title>Monthly late rate. Higher points mean a larger share of eligible orders arrived late.</title>${[0, 0.25, 0.5, 0.75, 1].map((t) => `<line x1="${pad}" x2="${w - pad}" y1="${y(t * max)}" y2="${y(t * max)}" stroke="#dce5e7"/><text x="${pad - 6}" y="${y(t * max) + 4}" text-anchor="end">${pct(t * max)}</text>`).join("")}${paths.map((path) => `<polyline points="${path.map((p) => p.x + "," + p.y).join(" ")}" fill="none" stroke="#08766d" stroke-width="3"/>`).join("")}${points
    .filter(Boolean)
    .map(
      (p) =>
        `<circle cx="${p.x}" cy="${p.y}" r="4" fill="#08766d"><title>${p.id}: ${pct(p.s.rate)}, ${p.s.k} late of ${p.s.n} eligible</title></circle>`,
    )
    .join(
      "",
    )}${peakLabel}${data.map((r, i) => (i % Math.max(1, Math.ceil(data.length / 6)) === 0 || i === data.length - 1 ? `<text x="${x(i)}" y="${h - 10}" text-anchor="middle">${esc(readableMonth(r.id))}</text>` : "")).join("")}</svg>`;
  return panel(
    "Late deliveries by purchase month",
    takeaway + '<p class="chart-reading-key">Higher line = more orders arriving late. Orders are grouped by purchase month.</p><p class="chart-axis-label">Eligible orders delivered late (%)</p><div class="line-chart" tabindex="0" role="region" aria-label="Scrollable monthly late-rate chart">' +
      svg +
      "</div>" +
      `<p class="chart-scale">${peak ? "Highlighted month meets" : "No month meets"} the minimum of ${fmt(applied.minimum)} eligible orders. This is an observed comparison, not proof of a cause.</p>` +
      detailPanel("Read every month and denominator", trendViewDetails()),
  );
}
function delayView() {
  const e = filtered.filter((r) => r.eligible),
    late = e.filter((r) => r.late),
    on = e.filter((r) => !r.late),
    entries = [];
  for (const [label, key] of [
    ["Approval to carrier handoff", "pre_days"],
    ["After carrier handoff", "post_days"],
    ["Purchase to delivery", "fulfilment_days"],
  ]) {
    for (const [group, rs, color] of [
      ["Late orders", late, "amber"],
      ["On-time orders", on, "teal"],
    ])
      entries.push({
        label: label + " · " + group,
        value: q(
          rs.map((r) => r[key]),
          0.5,
        ),
        color,
        note: `${fmt(rs.filter((r) => r[key] != null).length)} usable intervals / ${fmt(rs.length)} ${group.toLowerCase()}`,
      });
  }
  return (
    panel(
      "Where does delivery time accumulate?",
      deliveryJourney() +
      "<p>Compare typical elapsed time at each stage. All bars use the same scale in days. Longer time does not establish who caused a delay.</p>" +
        chartRows("Median days by delivery stage", entries, { unit: "days" }),
    ) +
    promiseWindowView() +
    detailPanel(
      "Stage definitions, exact values and monthly evidence",
      delayViewDetails(),
    )
  );
}
function deliveryJourney() {
  return '<ol class="delivery-journey" aria-label="Recorded delivery milestones">' + [
    ["Purchased", "Customer places the order"],
    ["Approved", "Payment approval recorded"],
    ["Carrier handoff", "Order handed to transport"],
    ["Delivered", "Customer delivery recorded"],
  ].map(([title, note], i) => `<li><span class="journey-number" aria-hidden="true">${i + 1}</span><strong>${title}</strong><small>${note}</small></li>`).join("") +
    '</ol><p class="note">The promised date is a separate benchmark, not a physical milestone. Stage medians use independent eligible intervals and do not add up to a typical order journey.</p>';
}
function promiseWindowView() {
  const bands = Analytics.promiseWindows(filtered),
    eligible = filtered.filter((r) => r.eligible).length,
    covered = bands.reduce((n, b) => n + b.n, 0);
  return panel(
    "How do promise windows compare?",
    '<p>Purchase-to-promise lead time in calendar days. Compare the observed late rate alongside each group’s order count.</p>' +
    chartRows("Late rate by promised delivery window", bands.map((b) => ({
      label: b.label,
      value: b.rate,
      note: b.n ? `${fmt(b.k)} late / ${fmt(b.n)} eligible · 95% Wilson: ${pct(b.ci[0])}–${pct(b.ci[1])}${b.n < applied.minimum ? " · Below selected minimum volume" : ""}` : "No eligible orders in this band.",
    })), { unit: "", format: pct }) +
    `<p class="note">Coverage: ${fmt(covered)} / ${fmt(eligible)} eligible orders. Destination, product and period mix differ between groups. This does not show that extending promises would reduce delays or improve service.</p>`,
  );
}
function investigationBrief(segment) {
  const late = segment.rs.filter((r) => r.eligible && r.late),
    s = Analytics.stats(segment.rs),
    pre = late.filter((r) => r.pre_days != null),
    post = late.filter((r) => r.post_days != null);
  return `<details class="investigation-brief"><summary>Investigation brief</summary><dl><div><dt>More than a week late</dt><dd>${fmt(s.severe)} / ${fmt(s.k)} late orders</dd></div><div><dt>Median lateness</dt><dd>${fmt(s.median)} calendar days</dd></div><div><dt>Approval to handoff</dt><dd>${fmt(q(pre.map((r) => r.pre_days), 0.5))} elapsed days · n=${fmt(pre.length)} late orders</dd></div><div><dt>Handoff to delivery</dt><dd>${fmt(q(post.map((r) => r.post_days), 0.5))} elapsed days · n=${fmt(post.length)} late orders</dd></div></dl><p><strong>Proposed next step:</strong> inspect the affected timelines, compare processing and transport timing, and check the original delivery promises. Request carrier/service records before assigning responsibility.</p><p class="note">Late-rate 95% Wilson interval: ${pct(segment.ci[0])}–${pct(segment.ci[1])}. Independent stage coverage; this is a historical investigation proposal.</p></details>`;
}
function segmentEntries(kind) {
  return segments(kind === "seller" ? sellerKey : geoKey)
    .slice(0, 8)
    .map((x) => ({
      label:
        kind === "seller"
          ? sellerName(x.rs[0].seller_id) +
            " → " +
            stateName(x.rs[0].customer_state)
          : stateName(x.rs[0].seller_state) +
            " → " +
            stateName(x.rs[0].customer_state),
      value: x.s.k,
      note: `${pct(x.s.rate)} late · ${fmt(x.s.k)} / ${fmt(x.s.n)} eligible · other ${kind === "seller" ? "sellers" : "origin states"}: ${pct(x.p.rate)} from ${fmt(x.p.n)} orders`,
      action: {
        label:
          kind === "seller" ? "See affected orders" : "See destination orders",
        spec: {
          route: "orders",
          ...(kind === "seller" ? { seller: x.rs[0].seller_id } : {}),
          state: x.rs[0].customer_state,
          outcome: "late",
        },
      },
    }));
}
function sellerSupportingView() {
  return (
    panel(
      "How do priority seller groups compare?",
      `<p>Six seller–destination groups with at least ${fmt(applied.minimum)} eligible orders, selected by late-order count. Compare each group’s late rate with other sellers serving the same destination.</p>` +
        comparisonChart("Seller groups versus destination peers", segments(sellerKey).slice(0,6).map((x) => ({ label: sellerName(x.rs[0].seller_id) + " → " + stateName(x.rs[0].customer_state), focal: x.s, peer: x.p })), "Seller group", "Other sellers to the same destination") +
        '<p class="note">Seller references are stable display labels, not business names. Full source IDs, confidence intervals and comparison details are available below.</p>',
    ) +
    detailPanel(
      "Inspect complete seller comparisons and source identifiers",
      sellerViewDetails(),
    )
  );
}
function comparisonChart(title, comparisons, focalLabel, peerLabel) {
  if (!comparisons.length) return empty("No groups meet the selected minimum volume.");
  const width=1000, height=440, left=65, right=25, top=48, baseline=300,
    maximum=Math.max(.1,Math.ceil(Math.max(...comparisons.flatMap(g=>[g.focal.rate||0,g.peer.rate||0]))/.05)*.05),
    step=(width-left-right)/comparisons.length,
    y=(rate)=>baseline-(rate/maximum)*(baseline-top);
  const grid=[0,.25,.5,.75,1].map(t=>`<line x1="${left}" x2="${width-right}" y1="${y(t*maximum)}" y2="${y(t*maximum)}" stroke="#e0e7eb"/><text x="${left-10}" y="${y(t*maximum)+5}" text-anchor="end">${pct(t*maximum)}</text>`).join("");
  const columns=comparisons.map((g,i)=>{
    const center=left+step*(i+.5), words=g.label.split(" "), lines=[""];
    for(const word of words) { if((lines[lines.length-1]+" "+word).trim().length>20) lines.push(word); else lines[lines.length-1]=(lines[lines.length-1]+" "+word).trim(); }
    return [[g.focal,-29,"#bd7b18",focalLabel],[g.peer,5,"#08766b",peerLabel]].map(([s,offset,color,label])=>{
      const x=center+offset, valid=s.rate!=null, barTop=valid?y(s.rate):baseline;
      return `${valid?`<rect x="${x}" y="${barTop}" width="24" height="${baseline-barTop}" fill="${color}" rx="2"><title>${esc(g.label)} · ${esc(label)}: ${pct(s.rate)}, ${s.k}/${s.n} eligible</title></rect>`:""}<text x="${x+12}" y="${barTop-10}" text-anchor="middle" class="column-value">${valid?pct(s.rate):"—"}</text>`;
    }).join("")+`<text x="${center}" y="${baseline+28}" text-anchor="middle">${lines.map((line,j)=>`<tspan x="${center}" dy="${j?18:0}">${esc(line)}</tspan>`).join("")}<tspan x="${center}" dy="22" class="column-sample">n: ${fmt(g.focal.n)} | ${fmt(g.peer.n)}</tspan></text>`;
  }).join("");
  const evidence=comparisons.map(g=>`<section class="comparison-pair"><h3>${esc(g.label)}</h3>${[[focalLabel,g.focal],[peerLabel,g.peer]].map(([label,s])=>`<p>${esc(label)}: ${s.rate==null?"Unavailable":pct(s.rate)} · ${fmt(s.k)} late / ${fmt(s.n)} eligible · 95% interval: ${pct(Analytics.wilson(s.k,s.n)[0])}–${pct(Analytics.wilson(s.k,s.n)[1])}${s.n<50?" · Limited sample":""}</p>`).join("")}</section>`).join("");
  return `<figure class="comparison-chart" aria-label="${esc(title)}"><figcaption>${esc(title)}</figcaption><div class="column-legend"><span><i style="background:#bd7b18"></i>${esc(focalLabel)}</span><span><i style="background:#08766b"></i>${esc(peerLabel)}</span></div><p class="chart-scale">Late-delivery rate (%) · shared scale 0–${pct(maximum)}. Sample sizes below each group follow the legend order.</p><div class="column-scroll" tabindex="0" role="region" aria-label="Vertical comparison chart"><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title)}: paired vertical bars">${grid}${columns}</svg></div><details><summary>Exact counts, confidence intervals and sample support</summary>${evidence}</details><p class="note">Different order mixes can affect comparisons. Bars show observed rates, not causes. Missing rates remain unavailable. Charts resize to fit the available width.</p></figure>`;
}
function dimensionComparisons(key, label) {
  const scope = { ...applied, [key === "customer_state" ? "state" : "category"]: "" },
    universe = Analytics.filterRows(rows, scope).filter((r) => r.eligible && (key !== "category" || r.category_count === 1)),
    total = Analytics.stats(universe),
    all = new Map(Analytics.grouped(universe, (r) => r[key], 0).map((g) => [g.id,g.s]));
  const focalGroups = Analytics.grouped(filtered.filter((r) => key !== "category" || r.category_count === 1), (r) => r[key], applied.minimum);
  if (key === "customer_state") focalGroups.sort((a,b) => b.s.rate-a.s.rate || b.s.n-a.s.n || a.id.localeCompare(b.id));
  return focalGroups.slice(0,6).map((g) => {
    const excluded = all.get(g.id) || { k:0,n:0 }, n = total.n-excluded.n, k=total.k-excluded.k;
    return { label: label(g.id), focal:g.s, peer:{n,k,rate:Analytics.ratio(k,n)} };
  });
}
function allComparisonGroups(key) {
  const filterKey = {customer_state:"state",seller_id:"seller",category:"category"}[key];
  const scope = {...applied, [filterKey]:""};
  const eligible = Analytics.filterRows(rows, scope).filter(r => r.eligible &&
    (key !== "seller_id" || r.seller_count === 1) &&
    (key !== "category" || r.category_count === 1));
  return Analytics.grouped(eligible, r=>r[key], applied.minimum)
    .sort((a,b)=>b.s.rate-a.s.rate || b.s.n-a.s.n || String(a.id).localeCompare(String(b.id)));
}
const comparisonCounts = {};
const comparisonOptions = {};
function normaliseComparisonSearch(value) { return String(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase(); }
function comparisonSelection(key,label,requested) {
  const options={search:"",metric:"rate",sort:"metric",...comparisonOptions[key]};
  const universe=allComparisonGroups(key);
  const available=universe.filter(g=>normaliseComparisonSearch(label(g.id)).includes(normaliseComparisonSearch(options.search.trim())));
  available.sort((a,b)=>options.sort==="name"?label(a.id).localeCompare(label(b.id)):options.sort==="volume"?b.s.n-a.s.n || String(a.id).localeCompare(String(b.id)):(options.metric==="rate"?b.s.rate-a.s.rate:b.s.k-a.s.k)||b.s.n-a.s.n||String(a.id).localeCompare(String(b.id)));
  const desired=Number(requested);
  const count=Math.min(available.length,Math.max(1,Number.isFinite(desired)?Math.floor(desired):15));
  return {options,universe,available,count,groups:available.slice(0,count)};
}
function namedComparisonPlots(groups, label, value, display, maximum) {
  if (!groups.length) return "";
  const width = 1000, top = 40, baseline = 300;
  const step = 910 / groups.length;
  const labelSize = Math.min(12, step * .8);
  const angle = groups.length > 20 ? -90 : -55;
  const height = Math.max(480, 345 + Math.max(...groups.map(g=>label(g.id).length)) * labelSize * .62 * Math.abs(Math.sin(angle*Math.PI/180)));
  const y = n => baseline - n / maximum * (baseline - top);
  const grid = [0, .25, .5, .75, 1].map(t =>
    `<line x1="65" x2="975" y1="${y(t * maximum)}" y2="${y(t * maximum)}" stroke="#e7edf1"/><text x="53" y="${y(t * maximum) + 5}" text-anchor="end">${display(t * maximum)}</text>`
  ).join("");
  const bars = groups.map((g, i) => {
    const x = 65 + step * (i + .5), barWidth = Math.min(42, step * .65);
    const name = label(g.id);
    const detail = `${name}: ${display(value(g))} · ${fmt(g.s.k)} late / ${fmt(g.s.n)} eligible`;
    return `<g class="explorer-bar" tabindex="0" role="img" aria-label="${esc(detail)}" data-comparison-detail="${esc(detail)}"><title>${esc(detail)}</title><rect x="${x - barWidth / 2}" y="${y(value(g))}" width="${barWidth}" height="${baseline - y(value(g))}" fill="${i === 0 ? '#185b67' : '#459ca7'}" rx="${Math.min(3,barWidth/4)}"/>${groups.length <= 20 ? `<text x="${x}" y="${y(value(g)) - 12}" text-anchor="middle" class="explorer-value">${display(value(g))}</text>` : ''}<text x="${x}" y="320" transform="rotate(${angle} ${x} 320)" text-anchor="end" style="font-size:${labelSize}px" class="explorer-axis-name">${esc(name)}</text></g>`;
  }).join("");
  return `<div class="comparison-plot"><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${groups.length} named groups compared on one shared scale">${grid}${bars}</svg></div>`;
}
function allGroupChart(key,label,noun,requested=comparisonCounts[key]??15) {
  const {options,universe,available,count,groups}=comparisonSelection(key,label,requested);
  const metric=options.metric==="rate"?"Late-delivery rate":"Late orders", value=g=>options.metric==="rate"?g.s.rate:g.s.k, display=n=>options.metric==="rate"?pct(n):fmt(n);
  const ceiling=Math.max(0,...universe.map(value));
  const maximum=options.metric==="rate"?Math.max(.1,Math.ceil(ceiling/.05)*.05):Math.max(5,Math.ceil(ceiling/5)*5);
  const charts=namedComparisonPlots(groups,label,value,display,maximum);
  const first=groups[0];
  const evidence=groups.map((g,i)=>`<article class="comparison-evidence"><span class="evidence-rank">${i+1}</span><div><h3>${esc(label(g.id))}</h3><p>${fmt(g.s.k)} late / ${fmt(g.s.n)} eligible · 95% interval ${Analytics.wilson(g.s.k,g.s.n).map(pct).join('–')}</p></div><strong>${pct(g.s.rate)}</strong></article>`).join("");
  const select=(name,choices)=>`<label>${name}<select aria-label="${name}" data-comparison-option="${name==='Measure'?'metric':'sort'}">${choices.map(([v,t])=>`<option value="${v}" ${options[name==='Measure'?'metric':'sort']===v?'selected':''}>${t}</option>`).join('')}</select></label>`;
  return `<section class="comparison-workspace" data-comparison-key="${key}"><div class="explorer-toolbar"><label class="explorer-search">Search ${noun.toLowerCase()}<input type="search" data-comparison-option="search" value="${esc(options.search)}" placeholder="Find a ${noun==='Categories'?'category':noun==='States'?'state':'seller'}…"></label><label class="explorer-count">Show top <output>${count}</output><input type="range" min="1" max="${Math.max(1,available.length)}" value="${Math.max(1,count)}" ${available.length?'':'disabled'} data-comparison-count="${key}" aria-label="Number of ${noun.toLowerCase()} to compare"></label>${select('Measure',[['rate','Late rate (%)'],['count','Late orders']])}${select('Sort',[['metric','Highest measure'],['volume','Largest sample'],['name','Name A–Z']])}</div><div data-comparison-body><div class="explorer-heading"><div><span class="explorer-eyebrow">${esc(noun)} / COMPARISON</span><h2>${metric} by ${noun==='Categories'?'category':noun==='States'?'destination state':'seller'}</h2></div><span class="explorer-badge">${count} of ${available.length} groups</span></div><p class="explorer-scope">Comparing across all ${noun.toLowerCase()}; period and other filters apply. ${key==="seller_id"?"Single-seller orders only.":key==="category"?"Single-category orders only.":""}</p>${first?`<p class="explorer-takeaway"><strong>${esc(label(first.id))}</strong> · ${display(value(first))} · ${fmt(first.s.n)} eligible orders<span>${options.sort==='metric'?'Highest displayed measure':options.sort==='volume'?'Largest eligible sample':'First alphabetically'} · minimum ${fmt(applied.minimum)} eligible per group</span></p><figure class="comparison-chart all-group-chart"><div class="explorer-chart">${charts}</div><p class="comparison-readout" aria-live="polite">Hover or keyboard-focus a bar to inspect its name, measure and eligible orders.</p><figcaption>One chart · shared zero-based scale. Larger selections make bars and names denser; hover or focus a bar for readable details.</figcaption></figure>`:empty('No matching groups. Try another search or reduce the minimum order count.')}<details class="comparison-method"><summary>Comparison scope and method</summary><p>The ${noun.toLowerCase()} filter is cleared for this chart; the period and other dimension filters remain applied. ${key==='seller_id'?'Only single-seller orders are attributed. Seller names are stable aliases.':key==='category'?'Only single-category orders are attributed.':''} The axis remains fixed across search and count changes for the selected measure. Rates are observed associations, not causal estimates.</p></details><details class="explorer-evidence"><summary>Explore displayed groups <span>${count}</span></summary><div class="comparison-evidence-list">${evidence||'<p>No groups to display.</p>'}</div></details></div></section>`;
}
function geographySupportingView() {
  const list = Analytics.grouped(
    filtered,
    (r) => r.customer_state,
    applied.minimum,
  );
  return (
    '<div class="geography-comparisons">' + panel(
      "Where are late orders concentrated?",
      "<p>Top ten customer states by affected order count. The rate and eligible volume are shown together to distinguish scale from reliability.</p>" +
        chartRows(
          "Late orders by customer state",
          list.slice(0, 10).map((x) => ({
            label: stateName(x.id),
            value: x.s.k,
            note: `${pct(x.s.rate)} late · ${fmt(x.s.k)} / ${fmt(x.s.n)} eligible`,
            action: {
              label: "See affected orders",
              spec: { route: "orders", state: x.id, outcome: "late" },
            },
          })),
        ),
    ) +
    panel("Compare destination late rates", `<p>Six states with the highest observed late rates and at least ${fmt(applied.minimum)} eligible orders. Compare each with orders going to other states.</p>` + comparisonChart("Destination versus other destinations", dimensionComparisons("customer_state", stateName), "This destination", "Other destinations") + '<p>Other destinations retain the period, seller and category filters, excluding the focal state. This is not a matched geographic comparison.</p>') + '</div>' +
    panel(
      "Compare origin and destination states",
      chartRows("Late orders by geographic pair", segmentEntries("geography")) +
        "<p>State pairs do not identify actual carrier paths. See the complete comparison below for attribution and peer limits.</p>",
    ) +
    detailPanel(
      "Exact geographic rates, promise times and comparison tables",
      geographyViewDetails(),
    )
  );
}
function productSupportingView() {
  const list = productGroups();
  return (
    panel(
      "Which product categories need a closer look?",
      '<div class="row"><p>Top ten qualifying single-category groups, ranked by late orders. Multi-category exclusions and uncertainty remain available below.</p><button data-export-context="categories">Export category evidence CSV</button></div>' +
        chartRows(
          "Late orders by product category",
          list.slice(0, 10).map((x) => ({
            label: pretty(x.id),
            value: x.s.k,
            note: `${pct(x.s.rate)} late · ${fmt(x.s.k)} / ${fmt(x.s.n)} eligible`,
            action: {
              label: "See affected orders",
              spec: { route: "orders", category: x.id, outcome: "late" },
            },
          })),
        ),
    ) +
    panel("Compare categories directly", comparisonChart("Category versus other categories", dimensionComparisons("category", pretty), "This category", "Other single-category orders") + '<p>Other categories retain period, destination and seller filters, excluding the focal category. Multi-category orders are excluded from both sides.</p>') +
    panel(
      "What freight charges were recorded?",
      chartRows(
        "Median freight charge per eligible order",
        list.slice(0, 6).map((x) => ({
          label: pretty(x.id),
          value: q(
            x.rs.filter((r) => r.eligible).map((r) => r.freight_cents / 100),
            0.5,
          ),
          note: `${fmt(x.s.n)} eligible single-category orders`,
        })),
        { unit: "BRL", format: (n) => money(n) },
      ) +
        "<p>Recorded freight charges are not carrier costs, profit or demonstrated losses.</p>",
    ) +
    detailPanel(
      "Category rates, recorded weights, exclusions and exact data",
      productViewDetails(),
    )
  );
}
function experienceView() {
  const rv = Analytics.reviews(filtered),
    late = rv.find((x) => x.late),
    on = rv.find((x) => !x.late);
  return (
    panel(
      "How do review scores differ?",
      "<p>Low scores mean 1 or 2 out of 5. The timing-restricted comparison is shown beside the unrestricted comparison because many reviews were answered before delivery.</p>" +
        chartRows(
          "Share of selected reviews with low scores",
          [
            {
              label: "All selected reviews · late orders",
              value: late.rate,
              color: "amber",
              note: `${fmt(late.low)} low / ${fmt(late.n)} reviewed`,
            },
            {
              label: "All selected reviews · on-time orders",
              value: on.rate,
              note: `${fmt(on.low)} low / ${fmt(on.n)} reviewed`,
            },
            {
              label: "Answered on/after delivery · late orders",
              value: Analytics.ratio(late.postLow, late.postN),
              color: "amber",
              note: `${fmt(late.postLow)} low / ${fmt(late.postN)} timing-eligible reviews`,
            },
            {
              label: "Answered on/after delivery · on-time orders",
              value: Analytics.ratio(on.postLow, on.postN),
              note: `${fmt(on.postLow)} low / ${fmt(on.postN)} timing-eligible reviews`,
            },
          ],
          { unit: "", maximum: 1, format: pct },
        ) +
        '<p class="note">These are different reviewed populations, not causal estimates. Timing, review coverage and other order problems can affect the comparison.</p>',
    ) +
    panel(
      "Were reviews answered before delivery?",
      chartRows(
        "Selected reviews answered before actual delivery",
        rv.map((x) => ({
          label: x.late ? "Late orders" : "On-time orders",
          value: Analytics.ratio(x.before, x.n),
          note: `${fmt(x.before)} before delivery / ${fmt(x.n)} valid selected reviews`,
          color: x.late ? "amber" : "teal",
        })),
        { unit: "", maximum: 1, format: pct },
      ),
    ) +
    detailPanel(
      "Score distributions, timing coverage and exact review tables",
      experienceViewDetails(),
    )
  );
}
function queueView() {
  queue = segments(sellerKey);
  return (
    panel(
      "Start with these investigation groups",
      '<div class="row"><p>Highest late-order volumes first. Each card leads to the affected orders; no automatic fault or savings claim is made.</p><button id="exportQueue">Export queue CSV</button></div>' +
        (!queue.length
          ? empty(
              "No groups meet the minimum. Broaden the filters or lower the disclosed threshold.",
            )
          : '<div class="priority-grid">' +
            queue
              .slice(0, 8)
              .map(
                (x, i) =>
                  `<article class="priority-card"><span class="priority-number">${i + 1}</span><h3>${esc(sellerName(x.rs[0].seller_id))} → ${esc(stateName(x.rs[0].customer_state))}</h3><div class="priority-value">${fmt(x.s.k)} <small>late orders</small></div><p>${pct(x.s.rate)} late · ${fmt(x.s.n)} eligible orders</p><p>Other sellers to this destination: ${pct(x.p.rate)} late from ${fmt(x.p.n)} orders. ${x.p.n < 50 ? "Limited peer support." : ""}</p>${investigationBrief(x)}<button data-segment="${i}">See affected orders</button></article>`,
              )
              .join("") +
            "</div>"),
    ) +
    detailPanel(
      "Full queue, source identifiers and investigation notes",
      queueDetailsView(),
    )
  );
}
function validationView() {
  const v = validation;
  return (
    panel(
      "Did the selected seller groups remain relevant?",
      "<p>This fixed study selects sellers using 2017 evidence, then checks February–June 2018. It does not change with the screen filters.</p>" +
        chartRows(
          "Share of later late orders covered by ten selected sellers",
          [
            {
              label: "Selected by earlier late-order count",
              value: v.priority.later_late_share,
              note: `${fmt(v.priority.later_late_covered)} of ${fmt(v.validation_population.late)} later late orders · ${v.priority.supported_later}/10 groups have sufficient later support`,
            },
            {
              label: "Selected by earlier order volume",
              value: v.volume_baseline.later_late_share,
              color: "slate",
              note: `${fmt(v.volume_baseline.later_late_covered)} of ${fmt(v.validation_population.late)} later late orders · ${v.volume_baseline.supported_later}/10 groups have sufficient later support`,
            },
          ],
          { unit: "", maximum: 1, format: pct },
        ) +
        '<p class="note">Coverage is concentration of observed late orders, not prediction accuracy or proof that an intervention would work.</p>',
    ) +
    detailPanel(
      "Frozen rules, confidence intervals and validation results",
      validationDetailsView(),
    )
  );
}
function qualityView() {
  const reasons = [
    ...Analytics.group(filtered, (r) => r.eligibility_reason),
  ].map(([label, rs]) => ({
    label: pretty(label),
    value: rs.length,
    note: `${fmt(rs.length)} of ${fmt(filtered.length)} filtered orders`,
  }));
  return (
    panel(
      "Which orders can enter delivery comparisons?",
      chartRows("Order eligibility under the current filters", reasons) +
        "<p>Every order remains accounted for. A missing or reversed handoff interval does not automatically invalidate a usable delivery-date comparison.</p>",
    ) +
    detailPanel(
      "Source missingness, definitions and complete quality tables",
      qualityDetailsView(),
    )
  );
}
function overviewView() {
  const e = Analytics.executive(filtered, applied.minimum),
    s = e.s;
  if (!s.n) return overviewViewDetails();
  const late = e.reviews.find((x) => x.late);
  return (
    insightSection(
      "The main takeaways",
      insight(
        "Orders that missed the promise",
        pct(s.rate),
        `${fmt(s.k)} late out of ${fmt(s.n)} eligible completed orders. Median lateness: ${fmt(s.median)} days. ${pct(Analytics.ratio(s.severe, s.k))} of late orders were more than a week late.`,
        drill("See late orders", { route: "orders", outcome: "late" }),
      ) +
        (e.peak
          ? insight(
              "Most affected purchase month",
              esc(readableMonth(e.peak.id)) + " · " + pct(e.peak.s.rate),
              `${fmt(e.peak.s.k)} late / ${fmt(e.peak.s.n)} eligible. Highest observed rate among months meeting the minimum volume.`,
              drill("Explore that month", {
                route: "investigate",
                start: e.peak.id,
                end: e.peak.id,
              }),
            )
          : insight(
              "Monthly comparison",
              "Limited support",
              "No month meets the applied minimum volume.",
              "",
            )) +
        insight(
          "Read customer feedback carefully",
          pct(Analytics.ratio(late.before, late.n)),
          `${fmt(late.before)} / ${fmt(late.n)} selected reviews on late orders were answered before delivery. Timing affects the interpretation.`,
          drill("Compare review timing", { route: "experience" }),
        ),
    ) +
    '<div class="summary-charts">' +
    trendView() +
    panel("How late were deliveries?", severityTable(filtered)) +
    "</div>" +
    '<p class="overview-context">' + fmt(s.excluded) + ' orders are excluded from delivery comparisons. Use the sidebar to explore sellers, destinations and individual orders.</p>'
  );
}

function sellerView() { return allGroupChart("seller_id",sellerName,"Sellers")+detailPanel("Supporting analysis and peer comparisons",sellerSupportingView()); }

function geographyView() { return allGroupChart("customer_state",stateName,"States")+detailPanel("Supporting analysis and peer comparisons",geographySupportingView()); }

function productView() { return allGroupChart("category",pretty,"Categories")+detailPanel("Supporting analysis and peer comparisons",productSupportingView()); }
