-- Peers exclude the segment itself and share destination and purchase-month filters.
SELECT seller_id,seller_state,customer_state,count(*) eligible_orders,sum(late) late_orders,avg(late) late_rate
FROM order_facts WHERE eligible=1 AND seller_count=1
GROUP BY seller_id,seller_state,customer_state HAVING count(*)>=50 ORDER BY late_orders DESC,seller_id,customer_state;
