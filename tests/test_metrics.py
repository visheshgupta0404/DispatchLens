import json, sqlite3, unittest
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
from export_app_data import quantile, wilson, summary


class BoundaryTests(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.db.row_factory = sqlite3.Row
        schema = sqlite3.connect(ROOT / "data/processed/dispatchlens.sqlite")
        for table in [
            "orders",
            "items",
            "customers",
            "sellers",
            "products",
            "translations",
            "reviews",
        ]:
            self.db.execute(
                schema.execute(
                    'SELECT sql FROM sqlite_master WHERE type="table" AND name=?',
                    (table,),
                ).fetchone()[0]
            )
        self.db.execute("INSERT INTO customers VALUES ('c','u','0','City','SP')")
        self.db.executemany(
            "INSERT INTO sellers VALUES (?,?,?,?)",
            [("s1", "0", "City", "SP"), ("s2", "0", "City", "RJ")],
        )
        cols = [x[1] for x in self.db.execute("pragma table_info(orders)")]

        def order(
            id,
            delivery="2017-01-10 23:59:00",
            handoff="2017-01-03 00:00:00",
            promise="2017-01-10 00:00:00",
        ):
            values = {
                "order_id": id,
                "customer_id": "c",
                "order_status": "delivered",
                "order_purchase_timestamp": "2017-01-01 12:00:00",
                "order_approved_at": "2017-01-02 00:00:00",
                "order_delivered_carrier_date": handoff,
                "order_delivered_customer_date": delivery,
                "order_estimated_delivery_date": promise,
            }
            self.db.execute(
                "INSERT INTO orders VALUES (" + ",".join("?" for _ in cols) + ")",
                [values[c] for c in cols],
            )

        order("same_day")
        order("late", "2017-01-11 00:00:00")
        order("missing_handoff", handoff="")
        order("reverse", "2016-12-31 00:00:00")
        order("reverse_handoff", handoff="2017-01-01 13:00:00")
        order("future", "2018-02-02 00:00:00")
        order("multi")
        # A real product with a blank category must display Unknown, not an empty label.
        self.db.execute(
            "INSERT INTO products VALUES ('blank_category','','','','','250','','','')"
        )
        itemcols = [x[1] for x in self.db.execute("pragma table_info(items)")]
        for orderid, itemid, seller, price in [
            ("same_day", "1", "s1", "10.01"),
            ("same_day", "2", "s1", "20.02"),
            ("multi", "1", "s1", "12"),
            ("multi", "2", "s2", "13"),
            ("future", "1", "s1", "14"),
        ]:
            row = {
                "order_id": orderid,
                "order_item_id": itemid,
                "product_id": "blank_category" if orderid == "same_day" else "missing",
                "seller_id": seller,
                "shipping_limit_date": "",
                "price": price,
                "freight_value": "1.25" if orderid == "same_day" else "0",
            }
            self.db.execute(
                "INSERT INTO items VALUES (" + ",".join("?" for _ in itemcols) + ")",
                [row[c] for c in itemcols],
            )
        self.db.executemany(
            "INSERT INTO reviews VALUES (?,?,?,?,?,?,?)",
            [
                ("r1", "same_day", "1", "", "", "2017-01-10", "2017-01-11"),
                ("r2", "same_day", "5", "", "", "2017-01-10", "2017-01-12"),
            ],
        )
        schema.close()
        self.db.executescript((ROOT / "sql/03_order_facts.sql").read_text())

    def tearDown(self):
        self.db.close()

    def fact(self, id):
        return dict(
            self.db.execute(
                "SELECT * FROM order_facts WHERE order_id=?", (id,)
            ).fetchone()
        )

    def test_promised_day_is_on_time(self):
        self.assertEqual(self.fact("same_day")["late"], 0)
        self.assertEqual(self.fact("late")["days_late"], 1)

    def test_missing_handoff_preserves_delivery(self):
        r = self.fact("missing_handoff")
        self.assertEqual(r["eligible"], 1)
        self.assertIsNone(r["pre_days"])
        self.assertIsNone(r["post_days"])

    def test_reversed_outcome_excluded(self):
        self.assertEqual(self.fact("reverse")["eligible"], 0)

    def test_reversed_handoff_independent(self):
        r = self.fact("reverse_handoff")
        self.assertEqual(r["eligible"], 1)
        self.assertIsNone(r["pre_days"])
        self.assertIsNotNone(r["post_days"])

    def test_multi_item_amount_and_grain(self):
        self.assertEqual(self.fact("same_day")["merchandise_cents"], 3003)
        self.assertEqual(
            self.db.execute("SELECT count(*) FROM order_facts").fetchone()[0], 7
        )

    def test_multi_seller_no_attribution(self):
        r = self.fact("multi")
        self.assertEqual(r["seller_count"], 2)
        self.assertIsNone(r["seller_id"])

    def test_unknown_category_is_not_blank(self):
        self.assertEqual(self.fact("same_day")["category"], "Unknown")
        self.assertEqual(self.fact("same_day")["category_count"], 1)

    def test_freight_and_complete_weight(self):
        fact = self.fact("same_day")
        self.assertEqual(fact["freight_cents"], 250)
        self.assertEqual(fact["weight_known_items"], 2)
        self.assertEqual(fact["total_weight_kg"], 0.5)
        self.assertIsNone(self.fact("multi")["total_weight_kg"])

    def test_promise_and_review_timing(self):
        fact = self.fact("same_day")
        self.assertEqual(fact["promised_days"], 9)
        self.assertGreater(fact["review_after_delivery_days"], 0)
        self.assertEqual(fact["approval_days"], 0.5)

    def test_review_latest(self):
        self.assertEqual(self.fact("same_day")["review_score"], 5)

    def test_cutoff_no_future_delivery(self):
        self.db.executescript((ROOT / "sql/05_temporal_validation.sql").read_text())
        self.assertEqual(
            self.db.execute(
                "SELECT count(*) FROM exploration WHERE order_id='future'"
            ).fetchone()[0],
            0,
        )

    def test_quantile_and_wilson(self):
        self.assertEqual(quantile([1, None, 3], 0.9), 2.8)
        self.assertIsNone(quantile([], 0))
        lo, hi = wilson(0, 50)
        self.assertAlmostEqual(lo, 0)
        self.assertGreater(hi, 0)


class ReconciliationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.db = sqlite3.connect(ROOT / "data/processed/dispatchlens.sqlite")
        cls.db.row_factory = sqlite3.Row
        cls.meta = json.loads((ROOT / "dist/data/metadata.json").read_text())
        cls.rows = []
        for month in cls.meta["months"]:
            cls.rows.extend(
                dict(zip(cls.meta["fields"], r))
                for r in json.loads(
                    (ROOT / "dist/data" / (month + ".json")).read_text()
                )
            )

    @classmethod
    def tearDownClass(cls):
        cls.db.close()

    def test_join_count_and_amount(self):
        self.assertEqual(
            self.db.execute("SELECT count(*) FROM orders").fetchone()[0],
            self.db.execute("SELECT count(*) FROM order_facts").fetchone()[0],
        )
        a = self.db.execute(
            "SELECT sum(CAST(round(CAST(price AS REAL)*100) AS INTEGER)) FROM items"
        ).fetchone()[0]
        self.assertEqual(
            a,
            self.db.execute(
                "SELECT sum(merchandise_cents) FROM order_facts"
            ).fetchone()[0],
        )

    def test_freight_reconciles_after_joins(self):
        source = self.db.execute(
            "SELECT sum(CAST(round(CAST(freight_value AS REAL)*100) AS INTEGER)) FROM items"
        ).fetchone()[0]
        self.assertEqual(
            source,
            self.db.execute("SELECT sum(freight_cents) FROM order_facts").fetchone()[0],
        )

    def test_no_blank_category_or_partial_weight(self):
        self.assertEqual(
            self.db.execute(
                "SELECT count(*) FROM order_facts WHERE category='' OR (total_weight_kg IS NOT NULL AND weight_known_items<>item_count)"
            ).fetchone()[0],
            0,
        )

    def test_all_exported_rows_unique(self):
        self.assertEqual(len(self.rows), 99441)
        self.assertEqual(len(set(r["order_id"] for r in self.rows)), len(self.rows))

    def test_filter_sql_parity(self):
        for ref in json.loads((ROOT / "tests/fixtures/filter_reference.json").read_text()):
            rows = [
                r
                for r in self.rows
                if ref["start"] <= r["purchase_month"] <= ref["end"]
                and (ref["state"] is None or r["customer_state"] == ref["state"])
            ]
            s = summary(rows)
            self.assertEqual(
                (
                    len(rows),
                    s["eligible"],
                    s["late"],
                    round(s["merchandise_late_brl"] * 100),
                ),
                tuple(ref["sql"].values()),
            )

    def test_sql_peer_exclusion(self):
        query = (ROOT / "sql/07_peer_comparisons.sql").read_text()
        result = self.db.execute(
            query,
            dict(
                start="2017-01",
                end="2018-06",
                state="SP",
                seller=None,
                category=None,
                minimum=50,
            ),
        ).fetchall()
        for r in result[:10]:
            p = self.db.execute(
                "SELECT count(*),sum(late) FROM order_facts WHERE eligible=1 AND seller_count=1 AND purchase_month BETWEEN '2017-01' AND '2018-06' AND customer_state='SP' AND seller_id<>?",
                (r["seller_id"],),
            ).fetchone()
            self.assertEqual((r["peer_n"], r["peer_late"]), tuple(p))

    def test_validation_visibility_and_baseline(self):
        v = json.loads((ROOT / "docs/temporal_validation.json").read_text())
        self.assertEqual(len(v["priority"]["segments"]), 10)
        self.assertEqual(len(v["volume_baseline"]["segments"]), 10)
        self.assertEqual(
            self.db.execute(
                "SELECT count(*) FROM exploration WHERE order_delivered_customer_date>='2018-02-01'"
            ).fetchone()[0],
            0,
        )

    def test_no_private_fields_exported(self):
        runtime_files = {month + ".json" for month in self.meta["months"]} | {
            "metadata.json", "quality.json", "validation.json", "LICENSE.md"
        }
        self.assertEqual(
            {path.name for path in (ROOT / "dist/data").iterdir()}, runtime_files
        )
        for key in [
            "customer_id",
            "customer_unique_id",
            "review_comment_message",
            "customer_zip_code_prefix",
        ]:
            self.assertNotIn(key, self.meta["fields"])


if __name__ == "__main__":
    unittest.main()
