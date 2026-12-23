-- Delivery is now priced inside / outside Jashore. Move saved customers to the
-- new areas for their next order. Past orders keep the area they were sold with.
UPDATE "Customer"
SET "area" = CASE
  WHEN "address" ~* '(jashore|jessore|যশোর)' THEN 'INSIDE_JASHORE'
  ELSE 'OUTSIDE_JASHORE'
END
WHERE "area" IN ('INSIDE_DHAKA', 'OUTSIDE_DHAKA');
