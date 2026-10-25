-- Raw tables retain all source columns as TEXT. Unique indexes enforce declared grain.
CREATE UNIQUE INDEX orders_key ON orders(order_id);
CREATE UNIQUE INDEX items_key ON items(order_id,order_item_id);
CREATE UNIQUE INDEX customers_key ON customers(customer_id);
CREATE UNIQUE INDEX sellers_key ON sellers(seller_id);
CREATE UNIQUE INDEX products_key ON products(product_id);
CREATE UNIQUE INDEX translations_key ON translations(product_category_name);
