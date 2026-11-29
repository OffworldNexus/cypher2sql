SELECT n1."id"
FROM "item" AS n1
WHERE position(%s::text in (n1."name" COLLATE "C")) > 0
