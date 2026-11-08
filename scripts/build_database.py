import csv, hashlib, json, sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
TABLES = {
    "orders": "olist_orders_dataset.csv",
    "items": "olist_order_items_dataset.csv",
    "customers": "olist_customers_dataset.csv",
    "sellers": "olist_sellers_dataset.csv",
    "products": "olist_products_dataset.csv",
    "translations": "product_category_name_translation.csv",
    "reviews": "olist_order_reviews_dataset.csv",
}


def build():
    manifest = json.loads(
        (ROOT / "docs/source_manifest.json").read_text(encoding="utf-8")
    )
    checksums = {entry["file"]: entry["sha256"] for entry in manifest["files"]}
    for name in TABLES.values():
        source = ROOT / "data/raw" / name
        if hashlib.sha256(source.read_bytes()).hexdigest() != checksums[name]:
            raise ValueError(f"Source checksum mismatch: {source}")

    path = ROOT / "data/processed/dispatchlens.sqlite"
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists():
        path.unlink()
    db = sqlite3.connect(path)
    for table, name in TABLES.items():
        p = ROOT / "data/raw" / name
        with p.open(encoding="utf-8-sig", newline="") as f:
            reader = csv.reader(f)
            columns = next(reader)
            db.execute(
                "CREATE TABLE "
                + table
                + " ("
                + ",".join('"' + c + '" TEXT' for c in columns)
                + ")"
            )
            db.executemany(
                "INSERT INTO "
                + table
                + " VALUES ("
                + ",".join("?" for c in columns)
                + ")",
                reader,
            )
    for name in ["01_schema.sql", "03_order_facts.sql", "05_temporal_validation.sql"]:
        db.executescript((ROOT / "sql" / name).read_text(encoding="utf-8"))
    db.commit()
    db.row_factory = sqlite3.Row
    audit = {}
    for table in TABLES:
        cols = [x[1] for x in db.execute("PRAGMA table_info(" + table + ")")]
        audit[table] = {
            "rows": db.execute("SELECT count(*) FROM " + table).fetchone()[0],
            "missing": {
                c: db.execute(
                    "SELECT count(*) FROM "
                    + table
                    + ' WHERE "'
                    + c
                    + '"="" OR "'
                    + c
                    + '" IS NULL'
                ).fetchone()[0]
                for c in cols
            },
        }
    audit["quality_queries"] = [
        {"sql": q.strip(), "rows": [dict(x) for x in db.execute(q)]}
        for q in (ROOT / "sql/02_quality_checks.sql")
        .read_text(encoding="utf-8")
        .split(";")
        if q.strip()
    ]
    audit["orphans"] = {
        label: db.execute(q).fetchone()[0]
        for label, q in {
            "order_customer": "SELECT count(*) FROM orders o LEFT JOIN customers c USING(customer_id) WHERE c.customer_id IS NULL",
            "item_order": "SELECT count(*) FROM items i LEFT JOIN orders o USING(order_id) WHERE o.order_id IS NULL",
            "item_seller": "SELECT count(*) FROM items i LEFT JOIN sellers s USING(seller_id) WHERE s.seller_id IS NULL",
            "item_product": "SELECT count(*) FROM items i LEFT JOIN products p USING(product_id) WHERE p.product_id IS NULL",
            "review_order": "SELECT count(*) FROM reviews r LEFT JOIN orders o USING(order_id) WHERE o.order_id IS NULL",
        }.items()
    }
    audit["invalid_timestamps"] = {
        c: db.execute(
            'SELECT count(*) FROM orders WHERE "'
            + c
            + "\"<>'' AND julianday(\""
            + c
            + '") IS NULL'
        ).fetchone()[0]
        for c in [
            "order_purchase_timestamp",
            "order_approved_at",
            "order_delivered_carrier_date",
            "order_delivered_customer_date",
            "order_estimated_delivery_date",
        ]
    }
    audit["review_ambiguity"] = {
        "orders_with_multiple_reviews": db.execute(
            "SELECT count(*) FROM selected_reviews WHERE review_count>1"
        ).fetchone()[0],
        "duplicated_review_ids": db.execute(
            "SELECT count(*) FROM (SELECT review_id FROM reviews GROUP BY review_id HAVING count(*)>1)"
        ).fetchone()[0],
        "invalid_selected_scores": db.execute(
            "SELECT count(*) FROM selected_reviews WHERE review_score NOT IN ('1','2','3','4','5')"
        ).fetchone()[0],
        "tied_selection_keys": db.execute(
            "SELECT count(*) FROM (SELECT order_id,review_answer_timestamp,review_creation_date,review_id FROM reviews GROUP BY 1,2,3,4 HAVING count(*)>1)"
        ).fetchone()[0],
    }
    audit["chronology"] = {
        label: db.execute(
            "SELECT count(*) FROM orders WHERE julianday("
            + a
            + ")<julianday("
            + b
            + ")"
        ).fetchone()[0]
        for label, a, b in [
            (
                "approval_before_purchase",
                "order_approved_at",
                "order_purchase_timestamp",
            ),
            (
                "handoff_before_approval",
                "order_delivered_carrier_date",
                "order_approved_at",
            ),
            (
                "delivery_before_handoff",
                "order_delivered_customer_date",
                "order_delivered_carrier_date",
            ),
            (
                "delivery_before_purchase",
                "order_delivered_customer_date",
                "order_purchase_timestamp",
            ),
            (
                "promise_before_purchase",
                "order_estimated_delivery_date",
                "order_purchase_timestamp",
            ),
        ]
    }
    (ROOT / "docs/audit.json").write_text(
        json.dumps(audit, indent=2) + "\n", encoding="utf-8"
    )
    lines = [
        "# Source quality audit",
        "",
        "Generated with `python scripts/build_database.py`. Original files are checksum-verified before ingestion.",
        "",
        "## Table coverage",
        "",
        "| Table | Rows |",
        "| --- | ---: |",
    ] + [f'| {t} | {v["rows"]:,} |' for t, v in audit.items() if t in TABLES]
    lines += [
        "",
        "## Join integrity",
        "",
        json.dumps(audit["orphans"]),
        "",
        "Unique indexes passed for orders, item composite keys, customers, sellers, products and translations. Reviews intentionally allow duplicates. Full column missingness is in audit.json.",
        "",
        "## Chronology exceptions",
        "",
        json.dumps(audit["chronology"]),
        "",
        "## Eligibility, reviews and monthly coverage",
        "",
    ]
    for result in audit["quality_queries"]:
        lines += ["```json", json.dumps(result["rows"], indent=2), "```", ""]
    lines += [
        "## Handling rules",
        "",
        "Eligibility for delivery comparison, pre-handoff and post-handoff is independent. Unknown dimensions remain visible. Reviews are selected by latest answer, creation and ID; exact ties use score/title/message as deterministic fallback. No comment text is exported.",
        "",
        "## Cohort policy",
        "",
        "Opening 2016 months are sparse. Use Jan 2017–Jun 2018 for the main analysis. Freeze Jan–Dec 2017 priorities at 1 February 2018; January 2018 is a gap for maturation. Validate February–June 2018. A nominal source observation boundary of 1 September 2018 gives June a 62-day buffer; this is a project policy because snapshot extraction time is undocumented. Compare 30/60/90-day buffers and disclose unresolved orders.",
    ]
    (ROOT / "docs/data_quality_report.md").write_text(
        "\n".join(lines) + "\n", encoding="utf-8"
    )
    print(
        json.dumps(
            {
                "tables": {t: audit[t]["rows"] for t in TABLES},
                "chronology": audit["chronology"],
                "orphans": audit["orphans"],
            },
            indent=2,
        )
    )
    db.close()


if __name__ == "__main__":
    build()
