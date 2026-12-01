-- Migration 099 — 30-minute travel buffer after each shoot booking.
-- The team needs travel time after a shoot, so an active booking now reserves
-- its time plus 30 minutes after it. Replaces the 097 overlap rule.
-- Keep the 30 in sync with SHOOT_TRAVEL_BUFFER_MINUTES (shoot-bookings/constants).
-- If existing active bookings have less than 30 minutes between them, this
-- fails; move one of those bookings first.

alter table public.shoot_bookings
  drop constraint shoot_bookings_no_overlap;

alter table public.shoot_bookings
  add constraint shoot_bookings_no_overlap
  exclude using gist (
    tsrange(
      shoot_date + start_time,
      shoot_date + end_time + interval '30 minutes',
      '[)'
    ) with &&
  ) where (status <> 'cancelled');
