-- Migration 098 — Only admins and managers can change shoot bookings (team portal).
-- 097 let any team member manage bookings. Now every team member can read them,
-- but only team_role admin / manager can update (edit time, complete, cancel).

create or replace function public.is_shoot_booking_editor()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    join public.team_members t on t.id = p.team_member_id
    where p.id = auth.uid()
      and t.team_role in ('admin', 'manager')
  );
$$;

grant execute on function public.is_shoot_booking_editor() to authenticated;

drop policy if exists "Team manage shoot bookings" on public.shoot_bookings;

create policy "Team read shoot bookings"
  on public.shoot_bookings for select to authenticated
  using (public.is_team_profile());

create policy "Team edit shoot bookings"
  on public.shoot_bookings for update to authenticated
  using (public.is_shoot_booking_editor())
  with check (public.is_shoot_booking_editor());
