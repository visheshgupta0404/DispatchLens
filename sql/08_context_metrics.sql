-- Context metrics retain order grain and the same global category/state/seller filters.
-- :category NULL includes single, multiple and unknown categories.
WITH scoped AS (
 SELECT * FROM order_facts WHERE purchase_month BETWEEN :start AND :end
 AND (:state IS NULL OR customer_state=:state) AND (:seller IS NULL OR seller_id=:seller)
 AND (:category IS NULL OR category=:category)
)
SELECT count(*) orders,sum(eligible) eligible,sum(late) late,
 sum(CASE WHEN eligible=1 AND days_late>7 THEN 1 ELSE 0 END) severe,
 sum(CASE WHEN eligible=1 AND late=1 THEN freight_cents ELSE 0 END) freight_late_cents,
 sum(CASE WHEN eligible=1 AND category_count=1 THEN 1 ELSE 0 END) single_category_eligible,
 sum(CASE WHEN eligible=1 AND category_count>1 THEN 1 ELSE 0 END) multi_category_eligible,
 sum(CASE WHEN eligible=1 AND total_weight_kg IS NOT NULL THEN 1 ELSE 0 END) weight_known,
 sum(CASE WHEN eligible=1 AND review_score IS NOT NULL AND review_after_delivery_days<0 THEN 1 ELSE 0 END) reviews_before_delivery
FROM scoped;
