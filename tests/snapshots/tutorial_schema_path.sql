SELECT n3."sku"
FROM "product" AS n3
WHERE n3."sku" COLLATE "C" = %s::text
  AND EXISTS (
    SELECT 1
    FROM "customer" AS n1
    JOIN "order" AS n2 ON n2."customer_id" = n1."id"
    JOIN "order_line" AS r1 ON r1."order_id" = n2."id"
    WHERE r1."product_sku" COLLATE "C" = n3."sku" COLLATE "C"
      AND n1."country" COLLATE "C" = %s::text
  )
