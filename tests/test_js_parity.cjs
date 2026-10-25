const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const metadata = JSON.parse(fs.readFileSync("dist/data/metadata.json", "utf8"));
const records = metadata.months.flatMap((m) =>
  JSON.parse(fs.readFileSync("dist/data/" + m + ".json", "utf8")).map((v) =>
    Object.fromEntries(metadata.fields.map((f, i) => [f, v[i]])),
  ),
);
const controls = { "#minimum": { value: "50" }, "#state": { value: "" } };
const ctx = vm.createContext({
  document: { querySelector: (k) => controls[k] },
  console,
});
let source = fs.readFileSync("dist/assets/app.js", "utf8");
source = source.slice(0, source.search(/\(async\s*\(\)\s*=>/));
vm.runInContext(source, ctx);
ctx.records = records;
for (const ref of JSON.parse(
  fs.readFileSync("dist/data/filter_reference.json", "utf8"),
)) {
  ctx.ref = ref;
  const s = vm.runInContext(
    `stats(records.filter(r=>r.purchase_month>=ref.start&&r.purchase_month<=ref.end&&(!ref.state||r.customer_state===ref.state)))`,
    ctx,
  );
  assert.equal(s.n, ref.sql.eligible);
  assert.equal(s.k, ref.sql.late);
  assert.equal(s.cents, ref.sql.cents);
}
vm.runInContext(
  "rows=records.filter(r=>r.purchase_month>='2017-01'&&r.purchase_month<='2018-06');filtered=rows",
  ctx,
);
const all = vm.runInContext("segments(sellerKey)", ctx),
  first = all[0];
ctx.seller = first.rs[0].seller_id;
vm.runInContext("filtered=rows.filter(r=>r.seller_id===seller)", ctx);
const selected = vm
  .runInContext("segments(sellerKey)", ctx)
  .find((x) => x.id === first.id);
assert.equal(selected.p.n, first.p.n);
assert.equal(selected.p.k, first.p.k);
assert.equal(vm.runInContext("q([1,null,3],.9)", ctx), 2.8);
console.log(
  "PASS: JavaScript metrics match three SQL filter references; seller filter preserves external peers; quantiles match contract.",
);
