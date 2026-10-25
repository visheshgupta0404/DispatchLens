-- Bind :start, :end, :state, :seller, :category and :minimum.
SELECT category,count(*) eligible,sum(late) late,
 sum(freight_cents) freight_cents,sum(total_weight_kg IS NOT NULL) weight_known_orders
FROM order_facts WHERE eligible=1 AND category_count=1
 AND purchase_month BETWEEN :start AND :end
 AND (:state IS NULL OR customer_state=:state) AND (:seller IS NULL OR seller_id=:seller)
 AND (:category IS NULL OR category=:category)
GROUP BY category HAVING count(*)>=:minimum ORDER BY late DESC,category;
