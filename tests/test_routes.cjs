const fs = require("node:fs"),
  vm = require("node:vm"),
  assert = require("node:assert/strict");
const controls = {};
for (const id of [
  "start",
  "end",
  "state",
  "seller",
  "category",
  "minimum",
  "apply",
  "status",
  "content",
])
  controls["#" + id] = {
    value: "",
    textContent: "",
    disabled: false,
    setAttribute() {},
  };
let historyWrites = [];
let requests = [],
  location = { hash: "" };
const ctx = vm.createContext({
  URLSearchParams,
  location,
  history: {
    replaceState(_, __, hash) {
      historyWrites.push("replace");
      location.hash = hash;
    },
    pushState(_, __, hash) {
      historyWrites.push("push");
      location.hash = hash;
    },
  },
  document: { querySelector: (id) => controls[id] },
  fetch: (url) => new Promise((resolve) => requests.push({ url, resolve })),
  console,
});
for (const name of ["analytics", "insights", "visuals"])
  vm.runInContext(fs.readFileSync("dist/assets/" + name + ".js", "utf8"), ctx);
let app = fs.readFileSync("dist/assets/app.js", "utf8");
vm.runInContext(app.slice(0, app.search(/\(async\s*\(\)\s*=>/)), ctx);
const run = (code) => vm.runInContext(code, ctx),
  read = (code) => JSON.parse(JSON.stringify(run(code)));
run(
  `meta={schema_version:2,months:['2017-01','2017-02'],states:['SP','RJ'],categories:['Unknown','Multiple categories'],fields:['order_id','customer_state','seller_id','category']};render=()=>{};`,
);
location.hash = run(
  `routeURL('orders',{start:'2017-01',end:'2017-02',state:'SP',seller:'s1',category:'Multiple categories',minimum:75},{q:'abc 123',outcome:'late'})`,
);
let route = read("readRoute()");
assert.equal(route.filters.category, "Multiple categories");
assert.equal(route.filters.minimum, 75);
assert.equal(route.outcome, "late");
assert.equal(route.search, "abc 123");
assert.equal(route.route, "orders");
run(
  "filtered=[{order_id:'late',eligible:1,late:1,days_late:8},{order_id:'on',eligible:1,late:0,days_late:0}];outcome='late';search='';",
);
assert.equal(read("matching()").length, 1);
assert.equal(read("matching()")[0].order_id, "late");
assert.throws(() => run(`validateFilters({...defaultFilters(),minimum:1.5})`));
assert.throws(() =>
  run(`validateFilters({...defaultFilters(),start:'2018-05',end:'2017-01'})`),
);
assert.throws(() =>
  run(`validateFilters({...defaultFilters(),category:'invented'})`),
);
assert.equal(run("stateName('SP')"), "São Paulo");
assert.equal(run("stateName('RJ')"), "Rio de Janeiro");
assert.equal(run("segmentLabel('SP → RJ')"), "São Paulo → Rio de Janeiro");
assert.equal(run("segmentLabel('seller123 → SP')"), "seller123 → São Paulo");
assert.equal(run("stateName('Unknown')"), "Unknown");
const sourceStates = JSON.parse(
  fs.readFileSync("dist/data/metadata.json", "utf8"),
).states;
for (const state of sourceStates) {
  assert.notEqual(
    run(`stateName(${JSON.stringify(state)})`),
    state,
    "Full label missing for " + state,
  );
}
(async () => {
  let first = run(
    `apply({filters:{...defaultFilters(),start:'2017-01',end:'2017-01',state:'SP'},updateURL:false})`,
  );
  controls["#state"].value = "RJ";
  requests.shift().resolve({
    ok: true,
    json: async () => [
      ["a", "SP", "s1", "Unknown"],
      ["b", "RJ", "s2", "Unknown"],
    ],
  });
  await first;
  assert.equal(read("applied").state, "SP");
  assert(controls["#status"].textContent.includes("Jan 2017"));
  assert.equal(read("filtered")[0].order_id, "a");
  assert.equal(read("filtered").length, 1);
  let capturedDrill;
  const realApply = run("apply");
  ctx.captureDrill = (options) => { capturedDrill = options; };
  run("apply=captureDrill;applyDrill({route:'orders',state:'RJ',outcome:'late'});");
  assert.equal(capturedDrill.pushHistory, true);
  assert.equal(capturedDrill.focusPage, true);
  assert.equal(capturedDrill.filters.state, "RJ");
  assert.equal(run("outcome"), "late");
  ctx.realApply = realApply;
  run("apply=realApply");
  historyWrites = [];
  run("writeRoute('orders',true)");
  assert.deepEqual(historyWrites, ["push"]);
  run("writeRoute('orders')");
  assert.deepEqual(historyWrites, ["push", "replace"]);
  run("cache.clear()");
  requests = [];
  const a = run(
    `apply({filters:{...defaultFilters(),start:'2017-01',end:'2017-01',state:'SP'},updateURL:false})`,
  );
  const b = run(
    `apply({filters:{...defaultFilters(),start:'2017-02',end:'2017-02',state:'RJ'},updateURL:false})`,
  );
  requests[1].resolve({
    ok: true,
    json: async () => [["new", "RJ", "s2", "Unknown"]],
  });
  await b;
  requests[0].resolve({
    ok: true,
    json: async () => [["old", "SP", "s1", "Unknown"]],
  });
  await a;
  assert.equal(read("applied").start, "2017-02");
  assert.equal(read("filtered")[0].order_id, "new");
  run("cache.clear()");
  requests = [];
  const c = run(`loadMonth('2017-01')`),
    d = run(`loadMonth('2017-01')`);
  assert.equal(requests.length, 1);
  requests[0].resolve({
    ok: true,
    json: async () => [["one", "SP", "s1", "Unknown"]],
  });
  await Promise.all([c, d]);
  run("cache.clear()");
  requests = [];
  const bad = run(`loadMonth('2017-01')`);
  requests[0].resolve({ ok: true, json: async () => [["wrong-shape"]] });
  await assert.rejects(bad, /schema mismatch/);
  requests = [];
  const retry = run(`loadMonth('2017-01')`);
  assert.equal(requests.length, 1);
  requests[0].resolve({
    ok: true,
    json: async () => [["retry", "SP", "s1", "Unknown"]],
  });
  await retry;
  console.log(
    "PASS: Deep-link round trip, push/replace history semantics, invalid filters, immutable in-flight filters, stale response protection, request deduplication and schema-error retry.",
  );
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
