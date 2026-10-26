const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const meta = JSON.parse(fs.readFileSync("dist/data/metadata.json", "utf8"));
const records = meta.months.flatMap((m) =>
  JSON.parse(fs.readFileSync("dist/data/" + m + ".json", "utf8")).map(
    (values) =>
      Object.fromEntries(meta.fields.map((key, i) => [key, values[i]])),
  ),
);
const context = vm.createContext({});
vm.runInContext(fs.readFileSync("dist/assets/analytics.js", "utf8"), context);
const A = vm.runInContext("Analytics", context);
const scope = (f) =>
  records.filter(
    (r) => r.purchase_month >= f.start && r.purchase_month <= f.end,
  );
for (const ref of JSON.parse(
  fs.readFileSync("tests/fixtures/filter_reference.json", "utf8"),
)) {
  const s = A.stats(A.filterRows(scope(ref), { state: ref.state }));
  assert.equal(s.n, ref.sql.eligible);
  assert.equal(s.k, ref.sql.late);
  assert.equal(s.cents, ref.sql.cents);
}
for (const ref of JSON.parse(
  fs.readFileSync("tests/fixtures/context_reference.json", "utf8"),
)) {
  const rows = A.filterRows(scope(ref.filters), ref.filters),
    s = A.stats(rows),
    e = rows.filter((r) => r.eligible),
    review = A.reviews(rows);
  const promises = A.promiseWindows(rows);
  assert.equal(promises.reduce((n, b) => n + b.n, 0), e.length);
  for (const band of promises) {
    const sql = ref.promise_windows.find((r) => r.promise_band === band.id);
    assert.equal(band.n, sql?.eligible ?? 0);
    assert.equal(band.k, sql?.late ?? 0);
    assert.equal(band.rate, sql?.late_rate ?? null);
  }
  for (const [key, value] of Object.entries({
    orders: rows.length,
    eligible: s.n,
    late: s.k,
    severe: s.severe,
    freight_late_cents: s.freightCents,
    single_category_eligible: e.filter((r) => r.category_count === 1).length,
    multi_category_eligible: e.filter((r) => r.category_count > 1).length,
    weight_known: e.filter((r) => r.total_weight_kg != null).length,
    reviews_before_delivery: review.reduce((n, r) => n + r.before, 0),
  }))
    assert.equal(value, ref.sql[key] ?? 0, key);
  assert.equal(
    A.severity(rows).reduce((n, b) => n + b.n, 0),
    s.n,
  );
  for (const r of review)
    assert.equal(
      r.distribution.reduce((n, v) => n + v, 0),
      r.n,
    );
}
for (const ref of JSON.parse(
  fs.readFileSync("tests/fixtures/context_reference.json", "utf8"),
)) {
  const rows = A.filterRows(scope(ref.filters), ref.filters),
    reviews = A.reviews(rows);
  for (const r of ref.reviews) {
    const js = reviews.find((x) => Number(x.late) === r.late);
    assert.equal(js.n, r.valid_reviews);
    assert.equal(js.low, r.low_reviews);
    assert.equal(js.before, r.before_delivery);
    assert.equal(js.postN, r.after_delivery_reviews);
    assert.equal(js.postLow, r.after_delivery_low);
  }
  const categories = A.grouped(
    rows.filter((r) => r.category_count === 1),
    (r) => r.category,
    50,
  );
  assert.equal(categories.length, ref.categories.length);
  for (const r of ref.categories) {
    const js = categories.find((x) => x.id === r.category);
    assert.equal(js.s.n, r.eligible);
    assert.equal(js.s.k, r.late);
    assert.equal(
      js.rs.filter((x) => x.eligible).reduce((n, x) => n + x.freight_cents, 0),
      r.freight_cents,
    );
  }
  const peers = A.peerSegments(
    rows,
    A.filterRows(scope(ref.filters), ref.filters, { ignoreSeller: true }),
    "seller",
    50,
  );
  for (const r of ref.peers) {
    const js = peers.find(
      (x) =>
        x.rs[0].seller_id === r.seller_id &&
        x.rs[0].customer_state === r.customer_state,
    );
    assert.equal(js.p.n, r.peer_n);
    assert.equal(js.p.k, r.peer_late);
  }
}
const universe = scope({ start: "2017-01", end: "2018-06" }),
  all = A.peerSegments(universe, universe, "seller", 50),
  first = all[0],
  seller = first.rs[0].seller_id,
  focal = universe.filter((r) => r.seller_id === seller),
  selected = A.peerSegments(focal, universe, "seller", 50).find(
    (x) => x.id === first.id,
  );
assert.equal(first.p.n, selected.p.n);
assert.equal(first.p.k, selected.p.k);
const catRows = universe.filter((r) => r.category === "bed_bath_table"),
  catSegments = A.peerSegments(catRows, catRows, "seller", 50),
  cat = catSegments[0];
const explicit = catRows.filter(
  (r) =>
    r.eligible &&
    r.seller_count === 1 &&
    r.customer_state === cat.rs[0].customer_state &&
    r.seller_id !== cat.rs[0].seller_id,
);
assert.equal(cat.p.n, explicit.length);
assert.equal(
  cat.p.k,
  explicit.reduce((n, r) => n + r.late, 0),
);
const fixture = [0, 1, 3, 4, 7, 8, 14, 15].map((days) => ({
  eligible: 1,
  late: Number(days > 0),
  days_late: days,
  merchandise_cents: 100,
  freight_cents: 20,
}));
fixture.push({ eligible: 0, days_late: null });
assert.deepEqual(
  Array.from(A.severity(fixture), (r) => r.n),
  [1, 2, 2, 2, 1],
);
assert.equal(A.outcomeRows(fixture, "severe").length, 3);
assert.equal(A.outcomeRows(fixture, "excluded").length, 1);
assert.equal(A.q([1, null, 3], 0.9), 2.8);
assert.equal(A.ratio(1, 0), null);
const promiseFixture = [0, 7, 8, 14, 15, 21, 22, 30, 31].map((days) => ({
  eligible: 1, promised_days: days, late: 1,
}));
promiseFixture.push(
  { eligible: 0, promised_days: 7, late: 0 },
  ...[null, -1, 7.5, 8.5].map((days) => ({ eligible: 1, promised_days: days, late: 1 })),
);
assert.deepEqual(Array.from(A.promiseWindows(promiseFixture), (b) => b.n), [2, 2, 2, 2, 1]);
assert(A.promiseWindows([]).every((b) => b.n === 0 && b.rate === null));
assert.equal(
  A.freightRatio({ item_count: 0, merchandise_cents: 100, freight_cents: 0 }),
  null,
);
console.log(
  "PASS: SQL/UI parity for base and context filters, category/seller peers, severity boundaries, review distributions, empty cohorts and quantiles.",
);
