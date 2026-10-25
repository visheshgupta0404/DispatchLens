/* Pure analytical contracts shared by every route and regression checks. */
const Analytics = (() => {
  const ratio = (k, n) => (n ? k / n : null);
  function q(values, p) {
    const v = values
      .filter((x) => x != null && Number.isFinite(x))
      .sort((a, b) => a - b);
    if (!v.length) return null;
    const i = (v.length - 1) * p,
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
  function group(rows, key) {
    const m = new Map();
    for (const r of rows) {
      const k = key(r);
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(r);
    }
    return m;
  }
  function filterRows(rows, f, { ignoreSeller = false } = {}) {
    return rows.filter(
      (r) =>
        (!f.state || r.customer_state === f.state) &&
        (ignoreSeller || !f.seller || r.seller_id === f.seller) &&
        (!f.category || r.category === f.category),
    );
  }
  function stats(rows) {
    const e = rows.filter((r) => r.eligible),
      l = e.filter((r) => r.late);
    return {
      orders: rows.length,
      n: e.length,
      k: l.length,
      rate: ratio(l.length, e.length),
      median: q(
        l.map((r) => r.days_late),
        0.5,
      ),
      excluded: rows.length - e.length,
      cents: l.reduce((n, r) => n + r.merchandise_cents, 0),
      freightCents: l.reduce((n, r) => n + r.freight_cents, 0),
      severe: l.filter((r) => r.days_late > 7).length,
    };
  }
  function severity(rows) {
    const eligible = rows.filter((r) => r.eligible);
    return [
      { id: "on_time", label: "On time", test: (r) => r.days_late === 0 },
      {
        id: "1_3",
        label: "1–3 days late",
        test: (r) => r.days_late >= 1 && r.days_late <= 3,
      },
      {
        id: "4_7",
        label: "4–7 days late",
        test: (r) => r.days_late >= 4 && r.days_late <= 7,
      },
      {
        id: "8_14",
        label: "8–14 days late",
        test: (r) => r.days_late >= 8 && r.days_late <= 14,
      },
      { id: "15_plus", label: "15+ days late", test: (r) => r.days_late >= 15 },
    ].map((b) => ({
      id: b.id,
      label: b.label,
      n: eligible.filter(b.test).length,
      denominator: eligible.length,
    }));
  }
  function outcomeRows(rows, outcome) {
    return rows.filter(
      (r) =>
        outcome === "all" ||
        (outcome === "late" && r.eligible && r.late) ||
        (outcome === "on_time" && r.eligible && !r.late) ||
        (outcome === "severe" && r.eligible && r.days_late > 7) ||
        (outcome === "excluded" && !r.eligible),
    );
  }
  function reviews(rows) {
    return [false, true].map((late) => {
      const e = rows.filter((r) => r.eligible && Boolean(r.late) === late),
        valid = e.filter((r) => r.review_score != null),
        post = valid.filter(
          (r) =>
            r.review_after_delivery_days != null &&
            r.review_after_delivery_days >= 0,
        );
      return {
        late,
        eligible: e.length,
        n: valid.length,
        low: valid.filter((r) => r.review_score <= 2).length,
        rate: ratio(
          valid.filter((r) => r.review_score <= 2).length,
          valid.length,
        ),
        distribution: [1, 2, 3, 4, 5].map(
          (score) => valid.filter((r) => r.review_score === score).length,
        ),
        postN: post.length,
        postLow: post.filter((r) => r.review_score <= 2).length,
        before: valid.filter(
          (r) =>
            r.review_after_delivery_days != null &&
            r.review_after_delivery_days < 0,
        ).length,
        timingUnknown: valid.filter((r) => r.review_after_delivery_days == null)
          .length,
      };
    });
  }
  function grouped(rows, key, min = 1) {
    return [...group(rows, key)]
      .map(([id, rs]) => ({ id, rs, s: stats(rs) }))
      .filter((x) => x.s.n >= min)
      .sort((a, b) => b.s.k - a.s.k || a.id.localeCompare(b.id));
  }
  function executive(rows, min = 50) {
    const s = stats(rows),
      months = grouped(rows, (r) => r.purchase_month, min).sort(
        (a, b) => b.s.rate - a.s.rate || a.id.localeCompare(b.id),
      ),
      dest = grouped(rows, (r) => r.customer_state, min),
      categories = grouped(
        rows.filter((r) => r.category_count === 1),
        (r) => r.category,
        min,
      );
    return {
      s,
      peak: months[0] || null,
      destination: dest[0] || null,
      category: categories[0] || null,
      reviews: reviews(rows),
    };
  }
  function peerSegments(focal, universe, kind, min) {
    const e = focal.filter((r) => r.eligible && r.seller_count === 1),
      peers = universe.filter((r) => r.eligible && r.seller_count === 1),
      dest = new Map(),
      origin = new Map();
    for (const r of peers) {
      for (const [map, k] of [
        [dest, r.customer_state],
        [origin, r.seller_state + " → " + r.customer_state],
      ]) {
        if (!map.has(k)) map.set(k, { n: 0, k: 0 });
        map.get(k).n++;
        map.get(k).k += r.late;
      }
    }
    return grouped(
      e,
      (r) =>
        (kind === "seller" ? r.seller_id : r.seller_state) +
        " → " +
        r.customer_state,
      min,
    ).map((x) => {
      const all = dest.get(x.rs[0].customer_state),
        omit = kind === "seller" ? x.s : origin.get(x.id),
        p = { n: all.n - omit.n, k: all.k - omit.k };
      p.rate = ratio(p.k, p.n);
      return {
        ...x,
        p,
        ci: wilson(x.s.k, x.s.n),
        diff: p.n ? x.s.rate - p.rate : null,
      };
    });
  }
  function freightRatio(r) {
    return r.item_count > 0 && r.merchandise_cents > 0
      ? r.freight_cents / r.merchandise_cents
      : null;
  }
  function promiseWindows(rows) {
    const eligible = rows.filter((r) => r.eligible);
    return [
      ["0_7", "0–7 days", 0, 7],
      ["8_14", "8–14 days", 8, 14],
      ["15_21", "15–21 days", 15, 21],
      ["22_30", "22–30 days", 22, 30],
      ["31_plus", "31+ days", 31, Infinity],
    ].map(([id, label, low, high]) => {
      const rs = eligible.filter((r) =>
        Number.isInteger(r.promised_days) && r.promised_days >= low && r.promised_days <= high
      );
      const k = rs.filter((r) => r.late).length;
      return { id, label, n: rs.length, k, rate: ratio(k, rs.length), ci: wilson(k, rs.length) };
    });
  }
  return {
    ratio,
    q,
    wilson,
    group,
    filterRows,
    stats,
    severity,
    outcomeRows,
    reviews,
    grouped,
    executive,
    peerSegments,
    freightRatio,
    promiseWindows,
  };
})();
