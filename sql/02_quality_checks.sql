SELECT eligibility_reason,count(*) orders FROM order_facts GROUP BY eligibility_reason;
SELECT purchase_month,count(*) orders,sum(eligible) eligible,sum(late) late FROM order_facts GROUP BY purchase_month ORDER BY purchase_month;
SELECT count(*) duplicate_review_ids FROM (SELECT review_id FROM reviews GROUP BY review_id HAVING count(*)>1);
SELECT count(*) multi_review_orders FROM selected_reviews WHERE review_count>1;
