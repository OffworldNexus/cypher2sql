WITH b AS (SELECT n1."id"
FROM "customer" AS n1
WHERE EXISTS (
  SELECT 1
  FROM "order" AS n2
  JOIN "order_line" AS r1 ON r1."order_id" = n2."id"
  JOIN "product" AS n3 ON n3."sku" COLLATE "C" = r1."product_sku" COLLATE "C"
  WHERE n2."customer_id" = n1."id"
    AND n3."sku" COLLATE "C" = %s::text
)) SELECT name FROM customer JOIN b USING (id) WHERE name <> %s
