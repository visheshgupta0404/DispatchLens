import json, math, sqlite3, os, time, tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def atomic_text(path, content, encoding="utf-8"):
    """Never serve a partially rewritten JSON file to the running local app."""
    path = Path(path)
    with tempfile.NamedTemporaryFile(
        mode="w",
        encoding=encoding,
        dir=path.parent,
        prefix=".export-",
        suffix=".tmp",
        delete=False,
    ) as stream:
        stream.write(content)
        temp = Path(stream.name)
    try:
        for attempt in range(8):
            try:
                os.replace(temp, path)
                break
            except OSError:
                if attempt == 7:
                    raise
                time.sleep(0.1)
    finally:
        temp.unlink(missing_ok=True)


def quantile(values, p):
    v = sorted(x for x in values if x is not None)
    if not v:
        return None
    pos = (len(v) - 1) * p
    lo = int(pos)
    hi = min(lo + 1, len(v) - 1)
    return v[lo] + (v[hi] - v[lo]) * (pos - lo)


def wilson(k, n):
    if not n:
        return [None, None]
    z = 1.95996398454
    p = k / n
    den = 1 + z * z / n
    mid = (p + z * z / (2 * n)) / den
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / den
    return [mid - half, mid + half]


def summary(rows):
    e = [x for x in rows if x["eligible"]]
    late = [x for x in e if x["late"]]
    return {
        "orders": len(rows),
        "eligible": len(e),
        "excluded": len(rows) - len(e),
        "late": len(late),
        "late_rate": len(late) / len(e) if e else None,
        "late_interval": wilson(len(late), len(e)),
        "median_days_late": quantile([x["days_late"] for x in late], 0.5),
        "merchandise_late_brl": sum(x["merchandise_cents"] for x in late) / 100,
        "multi_seller": sum(x["seller_count"] > 1 for x in rows),
        "durations": {
            key: {
                "n": sum(x[key] is not None for x in e),
                "median": quantile([x[key] for x in e], 0.5),
                "p90": quantile([x[key] for x in e], 0.9),
            }
            for key in ["pre_days", "post_days", "fulfilment_days"]
        },
        "reviews": {
            label: {
                "n": sum(x["review_score"] is not None for x in group),
                "low": sum(
                    x["review_score"] is not None and x["review_score"] <= 2
                    for x in group
                ),
            }
            for label, group in [
                ("late", late),
                ("on_time", [x for x in e if not x["late"]]),
            ]
        },
    }


def temporal(db):
    # These rules are fixed in SQL, not chosen by inspecting validation outcomes.
    train = [dict(x) for x in db.execute("SELECT * FROM exploration")]
    later = [dict(x) for x in db.execute("SELECT * FROM validation")]

    def groups(rows):
        g = {}
        for r in rows:
            g.setdefault(r["seller_id"], []).append(r)
        return g

    a, b = groups(train), groups(later)
    qualified = [k for k, v in a.items() if len(v) >= 50]
    ranked = sorted(qualified, key=lambda k: (-sum(x["late"] for x in a[k]), k))[:10]
    baseline = sorted(qualified, key=lambda k: (-len(a[k]), k))[:10]

    def evaluate(keys):
        details = [
            {
                "seller_id": k,
                "earlier_n": len(a[k]),
                "earlier_late": sum(x["late"] for x in a[k]),
                "later_n": len(b.get(k, [])),
                "later_late": sum(x["late"] for x in b.get(k, [])),
            }
            for k in keys
        ]
        for record in details:
            record["earlier_rate"] = record["earlier_late"] / record["earlier_n"]
            record["later_rate"] = (
                record["later_late"] / record["later_n"] if record["later_n"] else None
            )
            record["later_interval"] = wilson(record["later_late"], record["later_n"])
        return {
            "segments": details,
            "supported_later": sum(x["later_n"] >= 50 for x in details),
            "later_late_covered": sum(x["later_late"] for x in details),
            "later_late_share": sum(x["later_late"] for x in details)
            / sum(x["late"] for x in later),
            "later_eligible": sum(x["later_n"] for x in details),
            "later_interval": wilson(
                sum(x["later_late"] for x in details),
                sum(x["later_n"] for x in details),
            ),
        }

    unresolved = db.execute(
        "SELECT count(*) FROM orders WHERE substr(order_purchase_timestamp,1,7) BETWEEN '2017-01' AND '2017-12' AND (order_delivered_customer_date='' OR order_delivered_customer_date>='2018-02-01')"
    ).fetchone()[0]
    sensitivity = []
    for days, end in [(30, "2018-07"), (60, "2018-06"), (90, "2018-05")]:
        rs = [
            dict(x)
            for x in db.execute(
                "SELECT * FROM order_facts WHERE purchase_month BETWEEN ? AND ?",
                ("2017-01", end),
            )
        ]
        sensitivity.append(
            {"buffer_days": days, "last_purchase_month": end, **summary(rs)}
        )
    return {
        "rules": {
            "segment": "seller_id on single-seller eligible orders",
            "minimum_earlier_n": 50,
            "top_k": 10,
            "selection": "observed late count descending, seller ID tie break",
            "exploration": "2017-01 through 2017-12",
            "cutoff": "2018-02-01 exclusive",
            "validation": "2018-02 through 2018-06",
            "source_observation_boundary": "2018-09-01 nominal, extraction date undocumented",
            "peer_rule": "same destination state and selected purchase period, excluding focal seller; peer n<50 flagged weak",
            "review_rule": "reviews are not used in priority selection; earlier review analysis requires answer before cutoff",
        },
        "earlier_unresolved_or_not_delivered_by_cutoff": unresolved,
        "priority": evaluate(ranked),
        "volume_baseline": evaluate(baseline),
        "selection_overlap": len(set(ranked) & set(baseline)),
        "validation_population": summary(later),
        "buffer_sensitivity": sensitivity,
    }


def main():
    db = sqlite3.connect(ROOT / "data/processed/dispatchlens.sqlite")
    db.row_factory = sqlite3.Row
    out = ROOT / "dist/data"
    out.mkdir(parents=True, exist_ok=True)
    fixtures = ROOT / "tests/fixtures"
    fixtures.mkdir(parents=True, exist_ok=True)
    rows = [dict(x) for x in db.execute("SELECT * FROM order_facts ORDER BY order_id")]
    fields = [
        "order_id",
        "purchase_month",
        "customer_state",
        "seller_id",
        "seller_state",
        "category",
        "category_count",
        "seller_count",
        "item_count",
        "merchandise_cents",
        "eligible",
        "eligibility_reason",
        "late",
        "days_late",
        "pre_days",
        "post_days",
        "fulfilment_days",
        "review_score",
        "review_count",
        "order_status",
        "order_purchase_timestamp",
        "order_approved_at",
        "order_delivered_carrier_date",
        "order_estimated_delivery_date",
        "order_delivered_customer_date",
        "freight_cents",
        "total_weight_kg",
        "weight_known_items",
        "promised_days",
        "approval_days",
        "review_after_delivery_days",
    ]
    months = sorted(set(x["purchase_month"] for x in rows))
    for month in months:
        data = [
            [round(x[f], 6) if isinstance(x[f], float) else x[f] for f in fields]
            for x in rows
            if x["purchase_month"] == month
        ]
        atomic_text(
            out / (month + ".json"),
            json.dumps(data, separators=(",", ":")),
            encoding="utf-8",
        )
    validation = temporal(db)
    atomic_text(
        out / "validation.json",
        json.dumps(validation, separators=(",", ":")),
        encoding="utf-8",
    )
    audit = json.loads((ROOT / "docs/audit.json").read_text(encoding="utf-8"))
    atomic_text(
        out / "quality.json", json.dumps(audit, separators=(",", ":")), encoding="utf-8"
    )
    scope = [x for x in rows if "2017-01" <= x["purchase_month"] <= "2018-06"]
    metadata = {
        "schema_version": 2,
        "fields": fields,
        "months": months,
        "default_start": "2017-01",
        "default_end": "2018-06",
        "states": sorted(set(x["customer_state"] for x in rows)),
        "categories": sorted(set(x["category"] for x in rows)),
        "sellers": sorted(set(x["seller_id"] for x in rows if x["seller_id"])),
        "sql_reference": summary(scope),
        "source": "https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce",
        "license": "CC BY-NC-SA 4.0",
        "changes": "Aggregated and filtered analytical records; comments, customer identifiers, addresses and coordinates omitted.",
    }
    atomic_text(
        out / "metadata.json",
        json.dumps(metadata, separators=(",", ":")),
        encoding="utf-8",
    )
    context_refs = []
    for spec in [
        dict(start="2017-01", end="2018-06", state=None, seller=None, category=None),
        dict(
            start="2018-02",
            end="2018-03",
            state="SP",
            seller=None,
            category="bed_bath_table",
        ),
        dict(
            start="2017-01", end="2018-06", state=None, seller=None, category="Unknown"
        ),
        dict(start="2025-01", end="2025-02", state=None, seller=None, category=None),
    ]:
        result = dict(
            db.execute(
                (ROOT / "sql/08_context_metrics.sql").read_text(encoding="utf-8"), spec
            ).fetchone()
        )
        context_refs.append(
            {
                "filters": spec,
                "sql": result,
                "promise_windows": [
                    dict(row)
                    for row in db.execute(
                        (ROOT / "sql/11_promise_windows.sql").read_text(encoding="utf-8"),
                        spec,
                    )
                ],
                "reviews": [
                    dict(row)
                    for row in db.execute(
                        (ROOT / "sql/10_review_experience.sql").read_text(
                            encoding="utf-8"
                        ),
                        spec,
                    )
                ],
                "categories": [
                    dict(row)
                    for row in db.execute(
                        (ROOT / "sql/09_category_evidence.sql").read_text(
                            encoding="utf-8"
                        ),
                        {**spec, "minimum": 50},
                    )
                ],
                "peers": [
                    dict(row)
                    for row in db.execute(
                        (ROOT / "sql/07_peer_comparisons.sql").read_text(
                            encoding="utf-8"
                        ),
                        {**spec, "minimum": 50},
                    )
                ][:5],
            }
        )
    atomic_text(
        fixtures / "context_reference.json",
        json.dumps(context_refs, indent=2),
        encoding="utf-8",
    )
    # Persist SQL reference for exact filter reconciliation.
    refs = []
    for start, end, state in [
        ("2017-01", "2018-06", None),
        ("2018-02", "2018-03", "SP"),
        ("2017-05", "2017-05", "RJ"),
    ]:
        q = "SELECT count(*) n,sum(eligible) eligible,sum(late) late,sum(CASE WHEN late=1 THEN merchandise_cents ELSE 0 END) cents FROM order_facts WHERE purchase_month BETWEEN ? AND ?"
        args = [start, end]
        if state:
            q += " AND customer_state=?"
            args.append(state)
        refs.append(
            {
                "start": start,
                "end": end,
                "state": state,
                "sql": dict(db.execute(q, args).fetchone()),
            }
        )
    atomic_text(
        fixtures / "filter_reference.json", json.dumps(refs, indent=2), encoding="utf-8"
    )
    atomic_text(
        ROOT / "docs/temporal_validation.json",
        json.dumps(validation, indent=2),
        encoding="utf-8",
    )
    s = summary(scope)
    rv = s["reviews"]
    text = [
        "# Findings",
        "",
        "Reproduce with `python scripts/rebuild.py`. Scope: January 2017–June 2018 purchase cohorts. These are observed associations.",
        "",
        "1. **Delivery promise misses.** "
        + f"{s['late']:,} of {s['eligible']:,} eligible completed orders were late ({s['late_rate']:.2%}); {s['excluded']:,} orders were excluded. Median lateness among late orders was {s['median_days_late']:.1f} calendar days. Merchandise value on these orders was BRL {s['merchandise_late_brl']:,.2f}; this is not lost revenue.",
        "",
        "2. **Review association.** "
        + f"Low review scores occurred in {rv['late']['low']:,}/{rv['late']['n']:,} reviewed late orders ({rv['late']['low']/rv['late']['n']:.1%}) and {rv['on_time']['low']:,}/{rv['on_time']['n']:,} reviewed on-time orders ({rv['on_time']['low']/rv['on_time']['n']:.1%}). Review coverage and selection can bias this comparison; it does not establish causality.",
        "",
        "3. **Later-period prioritisation.** "
        + f"The frozen ten sellers ranked by earlier observed late-order count covered {validation['priority']['later_late_share']:.1%} of later single-seller late orders. Prior-volume top ten covered {validation['volume_baseline']['later_late_share']:.1%}; selection overlap was {validation['selection_overlap']}/10. {validation['priority']['supported_later']}/10 priorities had at least 50 later eligible orders.",
        "",
        "## Investigation proposals",
        "",
        "Use the queue to inspect high-volume problems with same-destination peers. Longer pre-handoff times suggest reviewing processing and handoff practices; longer post-handoff times suggest reviewing transport timing and promises. Neither establishes responsibility.",
        "",
        "## Validation limits",
        "",
        "See temporal_validation.json for frozen rules, individual segments, support and intervals, unresolved orders and 30/60/90-day buffer sensitivity. Current statuses lack status-change histories. Seller/category mix and seasonal changes confound comparisons. The nominal observation boundary is a cohort policy, not a documented extraction timestamp. January 2018 is a maturation gap. Reviews never influence priority selection.",
    ]
    timing = context_refs[0]["reviews"]
    on_time, late_timing = timing
    text += [
        "",
        "## Review timing changes the interpretation",
        "",
        f"{late_timing['before_delivery']:,} of {late_timing['valid_reviews']:,} selected reviews on late orders ({late_timing['before_delivery']/late_timing['valid_reviews']:.1%}) were answered before the recorded delivery timestamp. Restricting to selected reviews answered on or after delivery gives {late_timing['after_delivery_low']:,}/{late_timing['after_delivery_reviews']:,} low scores ({late_timing['after_delivery_low']/late_timing['after_delivery_reviews']:.1%}) for late orders versus {on_time['after_delivery_low']:,}/{on_time['after_delivery_reviews']:,} ({on_time['after_delivery_low']/on_time['after_delivery_reviews']:.1%}) for on-time orders.",
        "",
        "Both comparisons are descriptive. The timing restriction changes the reviewed population and is not a causal correction. The official Olist data card says surveys can be sent once an order is received or its estimated delivery date is due. A pre-delivery review may describe an unresolved delay rather than the completed delivery experience.",
        "",
        "Reproduce timing counts with sql/10_review_experience.sql; review text remains excluded.",
    ]
    atomic_text(ROOT / "docs/findings.md", "\n".join(text) + "\n", encoding="utf-8")
    db.close()
    print(
        json.dumps(
            {
                "summary": s,
                "validation": {
                    k: validation[k]
                    for k in [
                        "selection_overlap",
                        "earlier_unresolved_or_not_delivered_by_cutoff",
                    ]
                },
            },
            indent=2,
        )
    )


if __name__ == "__main__":
    main()
