-- Migration 135: portal access follows the email and the status in the roster (docs/SECURITY.md).
-- 1. When the email of a team member or client changes or is cleared, logins with another email lose the link.
--    The login with the new email is linked as before. Capitals and spaces do not count as a change.
-- 2. current_profile_client_id() is null while the client is inactive, so every client policy follows.
-- Replaces three functions from 015 and 069; triggers, policies and grants stay. No data changes.
-- To roll back, run the old versions of these functions from 015 and 069 again.

create or replace function public.handle_team_member_portal_link()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' and lower(trim(new.email)) is distinct from lower(trim(old.email)) then
    update public.profiles p
    set role = 'user',
        team_member_id = null
    from auth.users u
    where u.id = p.id
      and p.team_member_id = new.id
      and lower(trim(u.email)) is distinct from lower(trim(new.email));
  end if;

  perform public.link_profile_by_email(new.email);
  return new;
end;
$$;

create or replace function public.handle_client_portal_link()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' and lower(trim(new.email)) is distinct from lower(trim(old.email)) then
    update public.profiles p
    set role = 'user',
        client_id = null
    from auth.users u
    where u.id = p.id
      and p.client_id = new.id
      and lower(trim(u.email)) is distinct from lower(trim(new.email));
  end if;

  perform public.link_profile_by_email(new.email);
  return new;
end;
$$;

create or replace function public.current_profile_client_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select p.client_id
  from public.profiles p
  join public.clients c on c.id = p.client_id
  where p.id = auth.uid()
    and c.is_active;
$$;
