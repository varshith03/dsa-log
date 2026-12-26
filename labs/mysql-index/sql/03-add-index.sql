-- Equality columns first, then the ORDER BY column, so MySQL can read the
-- matching rows already sorted and stop after 10.
CREATE INDEX idx_bookings_customer_member_created
  ON bookings (customer_id, family_member_id, created_at);

ANALYZE TABLE bookings;
