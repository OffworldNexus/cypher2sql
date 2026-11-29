SELECT n1."id"
FROM "item" AS n1
WHERE n1."sku" COLLATE "C" = ANY(%s::text[])
