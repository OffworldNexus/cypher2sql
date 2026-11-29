SELECT n1."id"
FROM "customer" AS n1
WHERE (n1."country" COLLATE "C" <> %s::text OR n1."country" IS NULL)
