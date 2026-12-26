-- Roles, step 2 of 2: remove what only the old version of the app needed.
--
-- When: AFTER the new version of the app is live and works. Paste all of it into the Supabase SQL Editor and run it once.
-- What: removes the old column team_role and the functions around it. The roles themselves do not change.
-- After: the old version of the app no longer works with this database, so do not go back to it.
-- Safe: all of it happens or nothing. Running it again changes nothing. Without step 1 it stops and removes nothing.
-- This file goes when the switch is done. The files in migrations/ already hold the result.

begin;

-- Stop when step 1 did not run: then team_role is still the only place that knows the roles
do $$
begin
  if to_regclass('public.dc_roles') is null or to_regprocedure('public.dc_permission(text, text)') is null then
    raise exception 'Run roles_1_add.sql first.';
  end if;
end;
$$;

drop trigger if exists match_team_role on public.dc_team_members;
drop function if exists public.dc_match_team_role();
drop function if exists public.dc_is_delivery_team();
drop function if exists public.dc_current_team_role();
alter table public.dc_team_members drop column if exists team_role;

commit;
