SELECT n1."id"
FROM "metric" AS n1
WHERE n1."x" > %s::double precision
  AND n1."x" <> 'NaN'::double precision
