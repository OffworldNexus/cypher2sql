SELECT n1."id"
FROM "customer" AS n1
LEFT JOIN LATERAL (
  SELECT TRUE AS "found"
  FROM "order" AS n2
  WHERE n2."customer_id" = n1."id"
    AND n2."id" = %s::bigint
) AS o1 ON TRUE
WHERE o1."found" IS NULL
