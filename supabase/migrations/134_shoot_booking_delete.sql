-- Migration 134: admins and managers can delete shoot bookings.
-- Before: nobody could (098 gave the team select and update only). Same people who can already
-- edit, complete and cancel a booking (is_shoot_booking_editor, 098). Clients still only cancel.
-- No data changes; to roll back, drop the policy.

drop policy if exists "Team delete shoot bookings" on public.shoot_bookings;

create policy "Team delete shoot bookings" on public.shoot_bookings for delete to authenticated
  using ((select public.is_shoot_booking_editor()));
