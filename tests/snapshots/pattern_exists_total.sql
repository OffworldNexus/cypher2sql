SELECT n1."id"
FROM "customer" AS n1
WHERE EXISTS (
  SELECT 1
  FROM "order" AS n2
  WHERE n2."customer_id" = n1."id"
    AND n2."total" > %s::bigint
)
