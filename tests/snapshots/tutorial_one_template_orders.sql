SELECT n2."id"
FROM "order" AS n2
WHERE EXISTS (
  SELECT 1
  FROM "customer" AS n1
  WHERE n2."customer_id" = n1."id"
    AND n1."name" COLLATE "C" = %s::text
)
