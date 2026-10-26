const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const meta = JSON.parse(fs.readFileSync("dist/data/metadata.json", "utf8"));
const records = meta.months.flatMap((m) =>
  JSON.parse(fs.readFileSync("dist/data/" + m + ".json", "utf8")).map((v) =>
    Object.fromEntries(meta.fields.map((key, i) => [key, v[i]])),
  ),
);
const ctx = vm.createContext({
  URLSearchParams,
  location: { hash: "#overview" },
  document: { querySelector: () => ({ value: "" }) },
  console,
});
for (const name of ["analytics", "insights", "visuals"])
  vm.runInContext(fs.readFileSync("dist/assets/" + name + ".js", "utf8"), ctx);
const app = fs.readFileSync("dist/assets/app.js", "utf8");
vm.runInContext(app.slice(0, app.search(/\(async\s*\(\)\s*=>/)), ctx);
Object.assign(ctx, {
  catalogue: meta,
  records,
  qualityData: JSON.parse(fs.readFileSync("dist/data/quality.json", "utf8")),
  validationData: JSON.parse(
    fs.readFileSync("dist/data/validation.json", "utf8"),
  ),
});
vm.runInContext(
  "meta=catalogue;quality=qualityData;validation=validationData;rows=records.filter(r=>r.purchase_month>='2017-01'&&r.purchase_month<='2018-06');filtered=rows",
  ctx,
);
for (const name of [
  "overviewView",
  "delayView",
  "sellerView",
  "geographyView",
  "productView",
  "experienceView",
  "queueView",
  "validationView",
  "qualityView",
  "orderView",
]) {
  const html = vm.runInContext("drilldowns=[];" + name + "()", ctx);
  assert.equal(typeof html, "string");
  assert(!/NaN|Infinity|width:-/.test(html), name + " invalid chart values");
  assert(
    html.includes("<figure") ||
      name === "orderView" ||
      (name === "queueView" && html.includes("priority-card")),
    name + " has no chart",
  );
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((x) => x[1]);
  assert.equal(new Set(ids).size, ids.length, name + " duplicate element IDs");
  if (name === "orderView") {
    assert(!html.includes("<table"));
    assert(html.includes("Source identifiers"));
    assert.equal((html.match(/class="evidence-card"/g) || []).length, 12);
  }
  if (name === "overviewView") {
    assert(html.includes("Late deliveries by purchase month"));
    assert(html.includes("About 19 out of every 100"));
    assert(html.includes("Mar 2018 · 19.0%"));
  }
  if (["sellerView","geographyView","productView"].includes(name)) {
    assert(html.includes("paired vertical bars"));
    const key={sellerView:'seller_id',geographyView:'customer_state',productView:'category'}[name];
    const expected=vm.runInContext(`allComparisonGroups('${key}').length`,ctx);
    assert.equal((html.match(/<rect /g)||[]).length,12+Math.min(15,expected));
    assert(html.includes('data-comparison-count'));
    assert(!/height="-/.test(html));
  }
  if (name === "geographyView") {
    assert(html.includes("Destination versus other destinations"));
    assert(html.includes("81 late / 358 eligible"));
    assert(html.includes("95% interval"));
  }
  if (name === "delayView") {
    assert(html.includes('aria-label="Recorded delivery milestones"'));
    assert(html.includes("How do promise windows compare?"));
    assert(html.includes("83,696 / 83,696 eligible orders"));
    assert(html.includes("does not show that extending promises"));
  }
  if (name === "queueView") {
    assert(html.includes("Investigation brief"));
    assert(html.includes("Request carrier/service records before assigning responsibility"));
  }
}
const destination = vm.runInContext("dimensionComparisons('customer_state',stateName)",ctx)[0];
vm.runInContext("comparisonOptions.customer_state={search:'Sao Paulo',metric:'count',sort:'metric'}",ctx);
let selection=vm.runInContext("comparisonSelection('customer_state',stateName,15)",ctx);
assert.equal(selection.count,1);
assert.equal(selection.groups[0].id,'SP');
assert.equal(selection.groups[0].s.k,1432);
vm.runInContext("comparisonOptions.customer_state={search:'no such state',metric:'rate',sort:'name'}",ctx);
assert(vm.runInContext("allGroupChart('customer_state',stateName,'States')",ctx).includes('No matching groups'));
vm.runInContext("comparisonOptions.customer_state={metric:'count',sort:'metric'}",ctx);
assert.equal(vm.runInContext("comparisonSelection('customer_state',stateName,15).groups[0].id",ctx),'RJ');
vm.runInContext("comparisonOptions.customer_state={sort:'volume'}",ctx);
assert.equal(vm.runInContext("comparisonSelection('customer_state',stateName,15).groups[0].id",ctx),'SP');
vm.runInContext("comparisonOptions.customer_state={}",ctx);
for (const requested of [1,15,26,9999]) {
  const html=vm.runInContext(`allGroupChart('customer_state',stateName,'States',${requested})`,ctx);
  const available=vm.runInContext("allComparisonGroups('customer_state').length",ctx);
  assert.equal((html.match(/<rect /g)||[]).length,Math.min(requested,available));
  assert.equal((html.match(/<svg /g)||[]).length,1);
  assert(!html.includes('max-width:none'));
  assert(!/NaN|Infinity|height="-/.test(html));
}
for (const [key,label,noun] of [['customer_state','stateName','States'],['seller_id','sellerName','Sellers'],['category','pretty','Categories']]) {
  const html=vm.runInContext(`allGroupChart('${key}',${label},'${noun}',9999)`,ctx);
  const names=vm.runInContext(`allComparisonGroups('${key}').map(g=>esc(${label}(g.id)))`,ctx);
  assert.equal((html.match(/class="explorer-axis-name"/g)||[]).length,names.length);
  for(const name of names) assert(html.includes(`class="explorer-axis-name">${name}</text>`),`Missing axis name: ${name}`);
  assert(!html.includes('rank numbers'));
  assert.equal((html.match(/class="comparison-plot"/g)||[]).length,1);
  assert.equal((html.match(/<svg /g)||[]).length,1);
  assert(html.includes('comparison-readout'));
}
assert.equal(destination.label,"Alagoas");
assert.equal(destination.focal.n,358);
assert.equal(destination.focal.k,81);
assert.equal(destination.peer.n,83338);
assert.equal(destination.peer.k,5849);
for (const key of ["customer_state","category"]) {
  const groups=vm.runInContext(`dimensionComparisons('${key}',String)`,ctx);
  for (const g of groups) assert(g.peer.n >= 0 && g.peer.k >= 0 && g.peer.k <= g.peer.n);
}
vm.runInContext("applied={...applied,state:'AL',category:'bed_bath_table',minimum:1};filtered=Analytics.filterRows(rows,applied)",ctx);
const limited = vm.runInContext("dimensionComparisons('customer_state',stateName)",ctx);
const together = vm.runInContext("allComparisonGroups('customer_state')",ctx);
assert(together.length > 1, 'State selection must not collapse the all-state comparison');
assert.equal(together.reduce((n,g)=>n+g.s.n,0),vm.runInContext("Analytics.filterRows(rows,{...applied,state:''}).filter(r=>r.eligible).length",ctx));
assert.equal(limited.length,1);
for (const g of limited) assert(g.peer.n > 0);
vm.runInContext("applied=defaultFilters();filtered=rows",ctx);
let entries = vm.runInContext("segmentEntries('geography')", ctx);
assert(
  entries.every(
    (x) => x.action.label === "See destination orders" && !x.action.spec.seller,
  ),
);
const aliases = vm.runInContext("meta.sellers.map(sellerName)", ctx);
assert.equal(new Set(aliases).size, meta.sellers.length);
let emptyChart = vm.runInContext(
  "chartRows('Zero',[{label:'A',value:0}],{})",
  ctx,
);
assert(emptyChart.includes("width:0%"));
vm.runInContext("rows=[];filtered=[]", ctx);
for (const name of [
  "overviewView",
  "delayView",
  "sellerView",
  "geographyView",
  "productView",
  "experienceView",
  "queueView",
  "qualityView",
  "orderView",
]) {
  const html = vm.runInContext("drilldowns=[];" + name + "()", ctx);
  assert(!/NaN|Infinity|width:-/.test(html), name + " empty-data failure");
}
console.log(
  "PASS: All chart-led routes render, no invalid/negative chart widths or duplicate IDs, order cards hide IDs, seller aliases are unique, geographic actions are correctly scoped, and empty/zero data stays readable.",
);
