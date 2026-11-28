SELECT n2."id"
FROM "node" AS n2
WHERE EXISTS (
  SELECT 1
  FROM "node" AS n1
  WHERE n1."id" = %s::bigint
    AND (
      n2."next_id" = n1."id"
      OR EXISTS (
        SELECT 1
        FROM "node" AS n3
        WHERE n3."next_id" = n1."id"
          AND n2."next_id" = n3."id"
          AND (n3."id") <> (n2."id")
      )
    )
)
