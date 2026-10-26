-- :dimension is customer_state or category. Compare a focal group with all
-- other eligible groups, retaining every applied filter except that dimension.
WITH universe AS (
 SELECT *, CASE WHEN :dimension='customer_state' THEN customer_state ELSE category END group_key
 FROM order_facts
 WHERE purchase_month BETWEEN :start AND :end AND eligible=1
 AND (:seller IS NULL OR seller_id=:seller)
 AND (:dimension='customer_state' OR :state IS NULL OR customer_state=:state)
 AND (:dimension='category' OR :category IS NULL OR category=:category)
 AND (:dimension!='category' OR category_count=1)
), grouped AS (
 SELECT group_key,count(*) eligible,sum(late) late FROM universe GROUP BY group_key
), totals AS (
 SELECT count(*) eligible,sum(late) late FROM universe
)
SELECT g.group_key,g.eligible,g.late,
 t.eligible-g.eligible peer_eligible,t.late-g.late peer_late
FROM grouped g CROSS JOIN totals t
WHERE g.eligible>=:minimum
AND (:dimension!='customer_state' OR :state IS NULL OR g.group_key=:state)
AND (:dimension!='category' OR :category IS NULL OR g.group_key=:category);
