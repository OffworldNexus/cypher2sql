WITH RECURSIVE
anchor1 AS NOT MATERIALIZED (
  SELECT n1."id" AS "k1"
  FROM "node" AS n1
  WHERE n1."id" = %s::bigint
),
reach1 (depth, src1, dst1, trail) AS MATERIALIZED (
  SELECT 1, e1."next_id", e1."id", ARRAY[ROW(e1."next_id", e1."id")]
  FROM "node" AS e1
  CROSS JOIN anchor1 AS a1
  WHERE e1."next_id" = a1."k1"
  UNION ALL
  SELECT reach1.depth + 1, e1."next_id", e1."id", reach1.trail || ROW(e1."next_id", e1."id")
  FROM reach1
  JOIN "node" AS e1 ON e1."next_id" = reach1.dst1
  WHERE reach1.depth < 3
    AND NOT (ROW(e1."next_id", e1."id") = ANY (reach1.trail))
)
SELECT n2."id"
FROM "node" AS n2
WHERE EXISTS (
  SELECT 1
  FROM reach1
  WHERE reach1.depth BETWEEN 1 AND 3
    AND reach1.dst1 = n2."id"
)
