-- Descriptive promise-window context, not a causal recommendation to extend promises.
-- Same order-grain eligibility and filters as delivery comparisons.
WITH scoped AS (
 SELECT *, CASE
   WHEN promised_days BETWEEN 0 AND 7 THEN '0_7'
   WHEN promised_days BETWEEN 8 AND 14 THEN '8_14'
   WHEN promised_days BETWEEN 15 AND 21 THEN '15_21'
   WHEN promised_days BETWEEN 22 AND 30 THEN '22_30'
   WHEN promised_days > 30 THEN '31_plus'
 END promise_band
 FROM order_facts
 WHERE purchase_month BETWEEN :start AND :end
 AND (:state IS NULL OR customer_state=:state)
 AND (:seller IS NULL OR seller_id=:seller)
 AND (:category IS NULL OR category=:category)
 AND eligible=1
 AND promised_days = CAST(promised_days AS INTEGER)
)
SELECT promise_band, count(*) eligible, sum(late) late,
 1.0*sum(late)/count(*) late_rate
FROM scoped WHERE promise_band IS NOT NULL
GROUP BY promise_band;
