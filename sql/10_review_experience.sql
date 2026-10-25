-- Selected reviews on eligible completed orders. No review text is used.
SELECT late,count(*) eligible,count(review_score) valid_reviews,
 sum(CASE WHEN review_score<=2 THEN 1 ELSE 0 END) low_reviews,
 sum(CASE WHEN review_score IS NOT NULL AND review_after_delivery_days<0 THEN 1 ELSE 0 END) before_delivery,
 sum(CASE WHEN review_score IS NOT NULL AND review_after_delivery_days>=0 THEN 1 ELSE 0 END) after_delivery_reviews,
 sum(CASE WHEN review_score<=2 AND review_after_delivery_days>=0 THEN 1 ELSE 0 END) after_delivery_low
FROM order_facts WHERE eligible=1 AND purchase_month BETWEEN :start AND :end
 AND (:state IS NULL OR customer_state=:state) AND (:seller IS NULL OR seller_id=:seller)
 AND (:category IS NULL OR category=:category)
GROUP BY late ORDER BY late;
