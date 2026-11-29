SELECT n1."id"
FROM "orders" AS n1
WHERE EXISTS (
  SELECT 1
  FROM "products" AS n2
  WHERE EXISTS (
    SELECT 1
    FROM "order_line" AS e1
    WHERE e1."order_id" = n1."id"
      AND e1."product_sku" COLLATE "C" = n2."sku" COLLATE "C"
  )
)
