-- Reusable filter contract: bind :start, :end, :state and :seller.
-- NULL state/seller means no restriction. Seller filter excludes ambiguous orders.
CREATE TEMP VIEW IF NOT EXISTS metric_contract AS SELECT * FROM order_facts;
-- Aggregate reference query (run directly with parameters, not executescript).
SELECT count(*) orders,sum(eligible) eligible,sum(late) late,
 sum(CASE WHEN late=1 THEN merchandise_cents ELSE 0 END) merchandise_late_cents
FROM order_facts WHERE purchase_month BETWEEN :start AND :end
 AND (:state IS NULL OR customer_state=:state) AND (:seller IS NULL OR seller_id=:seller);
-- Continuous interpolated quantiles: sort non-null durations, interpolate at (n-1)*p.
-- Browser and Python implement this exact rule; tests reconcile their results.
