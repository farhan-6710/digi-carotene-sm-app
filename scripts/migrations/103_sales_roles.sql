-- Migration 103 — Sales roles + CRM permission helpers (Sales CRM R1).
-- Adds Sales Manager and Sales Executive team roles and an "on leave" flag
-- used by round-robin assignment. Helper functions read the signed-in user's
-- team role so RLS policies stay short.

alter table public.team_members
  drop constraint if exists team_members_team_role_check;

alter table public.team_members
  add constraint team_members_team_role_check
  check (team_role in (
    'sm_executive', 'editor', 'manager', 'admin',
    'sales_manager', 'sales_executive'
  ));

alter table public.team_members
  add column if not exists on_leave boolean not null default false;

create or replace function public.current_team_member_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select team_member_id
  from public.profiles
  where id = auth.uid() and role = 'team';
$$;

create or replace function public.current_team_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select t.team_role
  from public.profiles p
  join public.team_members t on t.id = p.team_member_id
  where p.id = auth.uid() and p.role = 'team';
$$;

-- Admin, Sales Manager or Sales Executive.
create or replace function public.is_crm_user()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_team_role() in ('admin', 'sales_manager', 'sales_executive'), false);
$$;

-- Admin or Sales Manager: see and edit every lead, reassign, import/export.
create or replace function public.is_crm_manager()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_team_role() in ('admin', 'sales_manager'), false);
$$;

create or replace function public.is_crm_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_team_role() = 'admin', false);
$$;

grant execute on function public.current_team_member_id() to authenticated;
grant execute on function public.current_team_role() to authenticated;
grant execute on function public.is_crm_user() to authenticated;
grant execute on function public.is_crm_manager() to authenticated;
grant execute on function public.is_crm_admin() to authenticated;
