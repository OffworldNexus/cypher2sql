SELECT n2."id"
FROM "node" AS n2
WHERE EXISTS (
  SELECT 1
  FROM "node" AS n1
  WHERE n1."id" = %s::bigint
    AND EXISTS (
      WITH RECURSIVE reach1 (current, depth, trail) AS (
        SELECT ARRAY['Node', e11."id"::text]::text COLLATE "C", 1, ARRAY['0:' || ARRAY[e11."next_id"::text, e11."id"::text]::text COLLATE "C"]
        FROM "node" AS e11
        WHERE e11."next_id" = n1."id"
        UNION ALL
        SELECT step1.next_key, reach1.depth + 1, reach1.trail || step1.identity
        FROM reach1
        JOIN (
          SELECT ARRAY['Node', e12."next_id"::text]::text COLLATE "C" AS cursor_key, ARRAY['Node', e12."id"::text]::text COLLATE "C" AS next_key, '0:' || ARRAY[e12."next_id"::text, e12."id"::text]::text COLLATE "C" AS identity
          FROM "node" AS e12
        ) AS step1 ON step1.cursor_key = reach1.current
        WHERE reach1.depth < 2
          AND NOT (step1.identity = ANY (reach1.trail))
      )
      SELECT 1
      FROM reach1
      WHERE reach1.depth BETWEEN 1 AND 2
        AND reach1.current = ARRAY['Node', (n2."id")::text]::text COLLATE "C"
    )
)
