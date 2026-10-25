-- Same-destination peers, excluding focal seller; destination-period totals minus segment.
WITH universe AS (
 SELECT * FROM order_facts WHERE eligible=1 AND seller_count=1 AND purchase_month BETWEEN :start AND :end
 AND (:state IS NULL OR customer_state=:state) AND (:category IS NULL OR category=:category)
), segments AS (
 SELECT seller_id,customer_state,count(*) n,sum(late) k FROM order_facts
 WHERE eligible=1 AND seller_count=1 AND purchase_month BETWEEN :start AND :end
 AND (:state IS NULL OR customer_state=:state) AND (:category IS NULL OR category=:category) AND (:seller IS NULL OR seller_id=:seller)
 GROUP BY seller_id,customer_state
), destination AS (SELECT customer_state,count(*) n,sum(late) k FROM universe GROUP BY customer_state)
SELECT s.*,d.n-s.n peer_n,d.k-s.k peer_late FROM segments s JOIN destination d USING(customer_state)
WHERE s.n>=:minimum ORDER BY s.k DESC,s.seller_id,s.customer_state;
