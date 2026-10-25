-- Aggregate items BEFORE joining to orders, preserving one row per order.
CREATE TABLE item_summary AS
SELECT i.order_id,count(*) item_count,count(DISTINCT i.seller_id) seller_count,
 CASE WHEN count(DISTINCT i.seller_id)=1 THEN min(i.seller_id) END seller_id,
 CASE WHEN count(DISTINCT i.seller_id)=1 THEN min(s.seller_state) END seller_state,
 count(DISTINCT coalesce(p.product_category_name,'Unknown')) category_count,
 CASE WHEN count(DISTINCT coalesce(p.product_category_name,'Unknown'))=1
 THEN min(coalesce(t.product_category_name_english,p.product_category_name,'Unknown')) ELSE 'Multiple categories' END category,
 sum(CAST(round(CAST(i.price AS REAL)*100) AS INTEGER)) merchandise_cents
FROM items i LEFT JOIN sellers s USING(seller_id) LEFT JOIN products p USING(product_id)
LEFT JOIN translations t USING(product_category_name) GROUP BY i.order_id;
CREATE TABLE selected_reviews AS
SELECT * FROM (SELECT r.*,count(*) OVER(PARTITION BY order_id) review_count,
 row_number() OVER(PARTITION BY order_id ORDER BY review_answer_timestamp DESC,review_creation_date DESC,review_id DESC,CAST(review_score AS INTEGER) DESC,review_comment_title DESC,review_comment_message DESC) rn FROM reviews r) WHERE rn=1;
CREATE TABLE order_facts AS
WITH base AS (
SELECT o.*,c.customer_state,substr(o.order_purchase_timestamp,1,7) purchase_month,
 coalesce(i.item_count,0) item_count,coalesce(i.seller_count,0) seller_count,i.seller_id,
 coalesce(i.seller_state,'Unknown') seller_state,coalesce(i.category_count,0) category_count,
 coalesce(i.category,'Unknown') category,coalesce(i.merchandise_cents,0) merchandise_cents,
 CASE WHEN r.review_score IN ('1','2','3','4','5') THEN CAST(r.review_score AS INTEGER) END review_score,
 r.review_answer_timestamp,coalesce(r.review_count,0) review_count,
 CASE WHEN order_status='delivered' AND julianday(order_purchase_timestamp) IS NOT NULL
 AND julianday(order_delivered_customer_date)>=julianday(order_purchase_timestamp)
 AND julianday(order_estimated_delivery_date)>=julianday(order_purchase_timestamp) THEN 1 ELSE 0 END eligible,
 CASE WHEN julianday(order_delivered_carrier_date)>=julianday(order_approved_at)
 AND julianday(order_approved_at)>=julianday(order_purchase_timestamp)
 THEN julianday(order_delivered_carrier_date)-julianday(order_approved_at) END pre_days,
 CASE WHEN julianday(order_delivered_customer_date)>=julianday(order_delivered_carrier_date)
 AND julianday(order_delivered_carrier_date)>=julianday(order_purchase_timestamp)
 THEN julianday(order_delivered_customer_date)-julianday(order_delivered_carrier_date) END post_days
FROM orders o LEFT JOIN customers c USING(customer_id)
LEFT JOIN item_summary i USING(order_id) LEFT JOIN selected_reviews r USING(order_id))
SELECT *,CASE WHEN eligible=1 THEN CAST(julianday(date(order_delivered_customer_date))-julianday(date(order_estimated_delivery_date))>0 AS INTEGER) END late,
CASE WHEN eligible=1 THEN max(0,CAST(julianday(date(order_delivered_customer_date))-julianday(date(order_estimated_delivery_date)) AS INTEGER)) END days_late,
CASE WHEN eligible=1 THEN julianday(order_delivered_customer_date)-julianday(order_purchase_timestamp) END fulfilment_days,
CASE WHEN order_status<>'delivered' THEN 'Not delivered status' WHEN julianday(order_purchase_timestamp) IS NULL OR julianday(order_delivered_customer_date) IS NULL OR julianday(order_estimated_delivery_date) IS NULL THEN 'Missing or invalid outcome date' WHEN eligible=0 THEN 'Reversed delivery or promise chronology' ELSE 'Eligible' END eligibility_reason
FROM base;
CREATE UNIQUE INDEX facts_key ON order_facts(order_id);
CREATE INDEX facts_month ON order_facts(purchase_month,customer_state,seller_id);
