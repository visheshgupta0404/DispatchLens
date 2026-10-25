-- Frozen exploration window: Jan-Dec 2017. Cutoff: 2018-02-01.
-- Only delivered outcomes visible strictly before cutoff enter selection.
CREATE VIEW exploration AS SELECT * FROM order_facts WHERE eligible=1 AND seller_count=1
 AND purchase_month BETWEEN '2017-01' AND '2017-12' AND order_delivered_customer_date<'2018-02-01';
CREATE VIEW validation AS SELECT * FROM order_facts WHERE eligible=1 AND seller_count=1
 AND purchase_month BETWEEN '2018-02' AND '2018-06';
