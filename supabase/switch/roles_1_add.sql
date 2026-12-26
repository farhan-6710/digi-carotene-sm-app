-- Roles, step 1 of 2: add the roles that admins make themselves.
--
-- When: BEFORE the new version of the app is deployed. Paste all of it into the Supabase SQL Editor and run it once.
-- What: adds the table of roles with the six roles of today, gives every team member the role they have now, remembers
--   who creates a client, project, plan or post, and lets the roles decide who may see and change what.
-- After: the old version of the app keeps working, because the column team_role stays and is kept the same as the new
--   role. Then deploy the new version, check it, and run roles_2_remove_old.sql.
-- Safe: all of it happens or nothing. Running it again changes nothing.
-- This file goes when the switch is done. The files in migrations/ already hold the result.

begin;

-- The functions name each other in any order, so Postgres looks inside them only when they run
set local check_function_bodies = off;

-- New table and columns

create table if not exists public.dc_roles (
  id uuid primary key default gen_random_uuid(),
  name text not null check (btrim(name) <> ''),
  is_admin boolean not null default false,
  permissions jsonb not null default '{}' check (jsonb_typeof(permissions) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.dc_roles enable row level security;

alter table public.dc_team_members add column if not exists role_id uuid references public.dc_roles (id) on delete restrict;
alter table public.dc_clients add column if not exists created_by uuid references public.dc_team_members (id) on delete set null;
alter table public.dc_sm_projects add column if not exists created_by uuid references public.dc_team_members (id) on delete set null;
alter table public.dc_dev_projects add column if not exists created_by uuid references public.dc_team_members (id) on delete set null;
alter table public.dc_other_projects add column if not exists created_by uuid references public.dc_team_members (id) on delete set null;
alter table public.dc_production_plans add column if not exists created_by uuid references public.dc_team_members (id) on delete set null;
alter table public.dc_posts add column if not exists created_by uuid references public.dc_team_members (id) on delete set null;

create unique index if not exists dc_roles_lower_idx on public.dc_roles (lower(trim(name)));
create unique index if not exists dc_roles_is_admin_idx on public.dc_roles (is_admin) where (is_admin);
create index if not exists dc_team_members_role_id_idx on public.dc_team_members (role_id);
create index if not exists dc_sm_projects_created_by_idx on public.dc_sm_projects (created_by);
create index if not exists dc_dev_projects_created_by_idx on public.dc_dev_projects (created_by);
create index if not exists dc_other_projects_created_by_idx on public.dc_other_projects (created_by);

-- The roles to begin with. Admins can change all of them but Admin in the app, so they are added only when there are none
insert into public.dc_roles (name, is_admin, permissions)
select name, is_admin, permissions::jsonb
from (values
  ('Admin', true, '{}'),
  ('Manager', false, '{
    "dashboard": {"read": "all"},
    "tasks": {"read": "all", "create": "all", "update": "all", "delete": "all"},
    "posts": {"read": "own", "create": "all", "update": "all", "delete": "all", "approve": "all"},
    "productionPlans": {"read": "own", "contents": "all", "approve": "all"},
    "shoots": {"read": "all", "update": "all", "delete": "all"},
    "clients": {"read": "all", "create": "all", "update": "all", "delete": "all"},
    "projects": {"read": "own", "create": "all", "update": "all", "delete": "all", "socials": "all"},
    "results": {"read": "all", "create": "all", "update": "all"},
    "reports": {"read": "all"}
  }'),
  ('SM Executive', false, '{
    "dashboard": {"read": "all"},
    "tasks": {"read": "own", "create": "all", "update": "own", "delete": "own"},
    "posts": {"read": "own", "create": "all", "update": "all", "delete": "all"},
    "productionPlans": {"read": "own", "contents": "all"},
    "shoots": {"read": "all"},
    "projects": {"read": "own", "socials": "all"},
    "results": {"read": "all", "create": "all"},
    "reports": {"read": "all"}
  }'),
  ('Editor/Designer', false, '{
    "dashboard": {"read": "all"},
    "tasks": {"read": "own", "create": "all", "update": "own", "delete": "own"},
    "posts": {"read": "own"},
    "productionPlans": {"read": "own", "contents": "all"},
    "shoots": {"read": "all"},
    "projects": {"read": "own"},
    "results": {"read": "all", "create": "all"},
    "reports": {"read": "all"}
  }'),
  ('Sales Manager', false, '{
    "tasks": {"read": "own", "create": "all", "update": "own", "delete": "own"},
    "leads": {"read": "all", "create": "all", "update": "all", "assign": "all", "import": "all"},
    "crmSettings": {"read": "all"}
  }'),
  ('Sales Executive', false, '{
    "tasks": {"read": "own", "create": "all", "update": "own", "delete": "own"},
    "leads": {"read": "own", "create": "all", "update": "own"}
  }')
) as first_role (name, is_admin, permissions)
where not exists (select 1 from public.dc_roles);

-- Until step 2 both columns say the same. The old app saves team_role, the new one saves role_id. A role that the old
-- app does not know leaves team_role empty, and the old app then allows nothing
alter table public.dc_team_members alter column team_role drop not null, alter column team_role drop default;

create or replace function public.dc_match_team_role()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_names jsonb := '{"admin": "Admin", "manager": "Manager", "sm_executive": "SM Executive", "editor": "Editor/Designer",
    "sales_manager": "Sales Manager", "sales_executive": "Sales Executive"}';
begin
  if (tg_op = 'INSERT' and new.role_id is null)
    or (tg_op = 'UPDATE' and new.role_id is not distinct from old.role_id and new.team_role is distinct from old.team_role) then
    new.role_id := (select id from public.dc_roles where name = v_names ->> new.team_role);
  elsif tg_op = 'INSERT' or new.role_id is distinct from old.role_id then
    new.team_role := (
      select n.key from jsonb_each_text(v_names) n join public.dc_roles r on r.name = n.value where r.id = new.role_id);
  end if;
  return new;
end;
$$;
create or replace trigger match_team_role before insert or update on public.dc_team_members
  for each row execute function public.dc_match_team_role();

-- Everyone keeps the role they have
update public.dc_team_members t
set role_id = r.id
from public.dc_roles r
where t.role_id is null
  and r.name = case t.team_role
    when 'admin' then 'Admin'
    when 'manager' then 'Manager'
    when 'sm_executive' then 'SM Executive'
    when 'editor' then 'Editor/Designer'
    when 'sales_manager' then 'Sales Manager'
    when 'sales_executive' then 'Sales Executive'
  end;

-- Functions that are new or changed

-- What a team member may do: 'all', 'own' or null. Without read on a screen, nothing else on it counts
create or replace function public.dc_member_permission(p_member_id uuid, p_screen text, p_action text)
returns text
language sql
stable security definer
set search_path = public
as $$
  select case
    when r.is_admin then 'all'
    when r.permissions -> p_screen ->> 'read' in ('all', 'own') then r.permissions -> p_screen ->> p_action
  end
  from public.dc_team_members t
  join public.dc_roles r on r.id = t.role_id
  where t.id = p_member_id;
$$;

-- What the person who is signed in may do: 'all', 'own' or null
create or replace function public.dc_permission(p_screen text, p_action text)
returns text
language sql
stable security definer
set search_path = public
as $$
  select public.dc_member_permission(public.dc_current_team_member_id(), p_screen, p_action);
$$;

-- Is an admin signed in?
create or replace function public.dc_is_admin()
returns boolean
language sql
stable security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.dc_team_members t
    join public.dc_roles r on r.id = t.role_id
    where t.id = public.dc_current_team_member_id() and r.is_admin
  );
$$;

-- The names of the admins, for the team and for clients. Clients cannot read the roles themselves
create or replace function public.dc_fetch_admins()
returns table(id uuid, member_name text)
language sql
stable security definer
set search_path = public
as $$
  select t.id, t.member_name
  from public.dc_team_members t
  join public.dc_roles r on r.id = t.role_id and r.is_admin
  where public.dc_is_team_profile() or public.dc_current_profile_client_id() is not null
  order by t.member_name, t.id;
$$;

-- All projects this person manages, works on or created
create or replace function public.dc_my_project_ids()
returns setof uuid
language sql
stable security definer
set search_path = public
as $$
  select id from public.dc_sm_projects where manager_id = public.dc_current_team_member_id()
  union select id from public.dc_dev_projects where manager_id = public.dc_current_team_member_id()
  union select id from public.dc_other_projects where manager_id = public.dc_current_team_member_id()
  union select project_id from public.dc_sm_project_team_members
    where member_id = public.dc_current_team_member_id() and ended_at is null
  union select project_id from public.dc_dev_project_team_members
    where member_id = public.dc_current_team_member_id() and ended_at is null
  union select project_id from public.dc_other_project_team_members
    where member_id = public.dc_current_team_member_id() and ended_at is null
  union select id from public.dc_sm_projects where created_by = public.dc_current_team_member_id()
  union select id from public.dc_dev_projects where created_by = public.dc_current_team_member_id()
  union select id from public.dc_other_projects where created_by = public.dc_current_team_member_id();
$$;

-- All production plans this person manages, works on or created
create or replace function public.dc_my_plan_ids()
returns setof uuid
language sql
stable security definer
set search_path = public
as $$
  select id from public.dc_production_plans
    where public.dc_current_team_member_id() in (manager_id, shoot_incharge_id, created_by)
  union select production_plan_id from public.dc_production_plan_team_members
    where member_id = public.dc_current_team_member_id() and ended_at is null;
$$;

-- The clients of the projects and plans this person may see. Without security definer, so the policies decide which
create or replace function public.dc_my_client_ids()
returns setof uuid
language sql
stable
set search_path = public
as $$
  select client_id from public.dc_sm_projects
  union select client_id from public.dc_dev_projects
  union select client_id from public.dc_other_projects
  union select client_id from public.dc_production_plans;
$$;

-- May this person see the task?
create or replace function public.dc_can_see_task(p_task_id uuid)
returns boolean
language sql
stable security definer
set search_path = public
as $$
  select exists (select 1 from public.dc_tasks t where t.id = p_task_id and (
    public.dc_permission('tasks', 'read') = 'all'
    or (public.dc_permission('tasks', 'read') = 'own' and (
      public.dc_current_team_member_id() in (t.created_by_team_member_id, t.reviewer_id)
      or public.dc_works_on_task_project(t.sm_project_id, t.dev_project_id, t.other_project_id)
      or public.dc_is_linked_to_task(t.id, t.parent_id)
    ))
  ));
$$;

-- May this person change who does the task? The one who raises a task also picks its people
create or replace function public.dc_can_manage_task_people(p_task_id uuid)
returns boolean
language sql
stable security definer
set search_path = public
as $$
  select exists (select 1 from public.dc_tasks t where t.id = p_task_id and (
    (public.dc_permission('tasks', 'update') = 'all' and public.dc_can_see_task(t.id))
    or (coalesce(public.dc_permission('tasks', 'update'), public.dc_permission('tasks', 'create')) is not null
      and t.created_by_team_member_id = public.dc_current_team_member_id())
    or (public.dc_permission('tasks', 'update') is not null
      and public.dc_works_on_task_project(t.sm_project_id, t.dev_project_id, t.other_project_id))
  ));
$$;

-- May this person change the task and what belongs to it?
create or replace function public.dc_can_edit_task_checklist(p_task_id uuid)
returns boolean
language sql
stable security definer
set search_path = public
as $$
  select exists (select 1 from public.dc_tasks t where t.id = p_task_id and (
    (public.dc_permission('tasks', 'update') = 'all' and public.dc_can_see_task(t.id))
    or (public.dc_permission('tasks', 'update') is not null and (
      public.dc_manages_task_project(t.sm_project_id, t.dev_project_id, t.other_project_id)
      or t.created_by_team_member_id = public.dc_current_team_member_id()
      or public.dc_is_task_assignee(t.id)
    ))
  ));
$$;

-- The leads this person sees when they may read only their own: theirs, and those without an owner
create or replace function public.dc_my_lead_ids()
returns setof uuid
language sql
stable security definer
set search_path = public
as $$
  select id from public.dc_leads where owner_id = public.dc_current_team_member_id() or owner_id is null;
$$;

-- Does a permission for leads reach a lead of this owner? 'all' reaches every lead, 'own' the ones they own
create or replace function public.dc_crm_reaches_lead(p_action text, p_owner_id uuid)
returns boolean
language sql
stable security definer
set search_path = public
as $$
  select coalesce(public.dc_permission('leads', p_action) = 'all'
    or (public.dc_permission('leads', p_action) = 'own' and p_owner_id = public.dc_current_team_member_id()), false);
$$;

-- May this person see the lead?
create or replace function public.dc_crm_can_view_lead(p_lead_id uuid)
returns boolean
language sql
stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.dc_leads l
    where l.id = p_lead_id
      and (l.deleted_at is null or public.dc_crm_reaches_lead('delete', l.owner_id))
      and (public.dc_crm_reaches_lead('read', l.owner_id)
        or (public.dc_permission('leads', 'read') = 'own' and l.owner_id is null))
  );
$$;

-- May this person change the lead?
create or replace function public.dc_crm_can_edit_lead(p_lead_id uuid)
returns boolean
language sql
stable security definer
set search_path = public
as $$
  select exists (
    select 1 from public.dc_leads l
    where l.id = p_lead_id
      and l.deleted_at is null
      and public.dc_crm_can_view_lead(l.id)
      and public.dc_crm_reaches_lead('update', l.owner_id)
  );
$$;

-- The agency always keeps an admin. One request at a time, so two admins cannot take each other's role at once
create or replace function public.dc_keep_one_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (select 1 from public.dc_roles where id = old.role_id and is_admin) then
    perform pg_advisory_xact_lock(hashtext('dc_keep_one_admin'));
    if not exists (
      select 1
      from public.dc_team_members t
      join public.dc_roles r on r.id = t.role_id
      where r.is_admin
    ) then
      raise exception 'This is the only admin. Make someone else an admin first.';
    end if;
  end if;
  return null;
end;
$$;

-- Remember who created a row. Only the login counts, never a value that was sent
create or replace function public.dc_set_created_by()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    new.created_by := public.dc_current_team_member_id();
  elsif current_user = 'authenticated' then
    new.created_by := old.created_by;
  end if;
  return new;
end;
$$;

-- A post moves only to a project whose posts this person may see
create or replace function public.dc_check_post_project()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if current_user = 'authenticated' and new.project_id <> old.project_id
    and public.dc_permission('posts', 'read') is distinct from 'all'
    and new.project_id not in (select public.dc_my_project_ids()) then
    raise exception 'You cannot move a post to this project.';
  end if;
  return new;
end;
$$;

-- Who may change which fields of a project or plan. Who may not edit it can still change the social links with that
-- permission, and share it as its manager
create or replace function public.dc_guard_assigned_work()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_me uuid := public.dc_current_team_member_id();
  v_screen text := case when tg_table_name = 'dc_production_plans' then 'productionPlans' else 'projects' end;
  v_update text := public.dc_permission(v_screen, 'update');
  v_allowed text[] := array['updated_at'];
begin
  if current_user <> 'authenticated' or v_update = 'all' or (v_update = 'own' and old.created_by = v_me) then
    return new;
  end if;
  if public.dc_permission(v_screen, 'socials') is not null then
    v_allowed := v_allowed || 'socials'::text;
  end if;
  if old.manager_id = v_me then
    v_allowed := v_allowed || 'share_token'::text;
  end if;
  if to_jsonb(new) - v_allowed is distinct from to_jsonb(old) - v_allowed then
    raise exception 'Your role cannot change this.';
  end if;
  return new;
end;
$$;

-- Who may change the contents of a plan, and who may give which approval
create or replace function public.dc_guard_plan_item_approvals()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_me uuid := public.dc_current_team_member_id();
  v_approvals text[] := array[
    'manager_approval', 'shoot_incharge_approval', 'client_approval', 'shoot_completed', 'updated_at'];
  v_plan public.dc_production_plans%rowtype;
  v_old public.dc_production_plan_items%rowtype;
begin
  if current_user <> 'authenticated' then
    return new;
  end if;

  if v_me is null then
    if to_jsonb(new) - array['client_approval', 'updated_at']
      is distinct from to_jsonb(old) - array['client_approval', 'updated_at'] then
      raise exception 'You can only change the client approval.';
    end if;
    return new;
  end if;

  if tg_op = 'UPDATE' and public.dc_permission('productionPlans', 'contents') is null
    and to_jsonb(new) - v_approvals is distinct from to_jsonb(old) - v_approvals then
    raise exception 'Your role cannot change the contents of a plan.';
  end if;
  if public.dc_permission('productionPlans', 'approve') is not null then
    return new;
  end if;

  if tg_op = 'UPDATE' then
    v_old := old;
  else
    v_old.manager_approval := 'pending';
    v_old.client_approval := 'pending';
    v_old.shoot_incharge_approval := 'pending';
    v_old.shoot_completed := false;
  end if;
  select * into v_plan from public.dc_production_plans where id = new.production_plan_id;

  if (new.manager_approval, new.client_approval) is distinct from (v_old.manager_approval, v_old.client_approval) then
    raise exception 'Your role cannot change this approval.';
  end if;
  if new.shoot_incharge_approval is distinct from v_old.shoot_incharge_approval
    and v_plan.shoot_incharge_id is distinct from v_me then
    raise exception 'Only the shoot incharge can change this approval.';
  end if;
  if new.shoot_completed is distinct from v_old.shoot_completed
    and v_plan.shoot_incharge_id is distinct from v_me and v_plan.manager_id is distinct from v_me then
    raise exception 'Only the plan manager or shoot incharge can mark the shoot completed.';
  end if;
  return new;
end;
$$;

-- Move a task to its next status: who may do it, and what must be done first
create or replace function public.dc_task_transition(p_task_id uuid, p_action text, p_note text default null, p_reviewer_id uuid default null, p_override text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.dc_current_team_member_id();
  v_task public.dc_tasks%rowtype;
  v_note text := nullif(btrim(p_note), '');
  v_reviewer uuid;
  v_project_manager uuid;
  v_is_manager boolean;
  v_allowed boolean;
  v_from text[];
  v_to text;
  v_update text := public.dc_permission('tasks', 'update');
  v_blockers text;
  v_subtasks text;
begin
  if v_actor is null then
    raise exception 'Only team members can update a task.';
  end if;

  select * into v_task from public.dc_tasks where id = p_task_id for update;
  if not found or not public.dc_can_see_task(p_task_id) then
    raise exception 'Task not found.';
  end if;

  select coalesce(
    (select manager_id from public.dc_sm_projects where id = v_task.sm_project_id),
    (select manager_id from public.dc_dev_projects where id = v_task.dev_project_id),
    (select manager_id from public.dc_other_projects where id = v_task.other_project_id)
  ) into v_project_manager;

  v_is_manager := coalesce(v_update = 'all' or (v_update = 'own' and v_project_manager = v_actor), false);
  v_reviewer := coalesce(p_reviewer_id, v_task.reviewer_id);

  select r.from_statuses, r.to_status,
    v_is_manager or case r.who
      when 'reviewer' then coalesce(v_task.reviewer_id = v_actor, false)
      when 'raiser' then v_update is not null and coalesce(v_task.created_by_team_member_id = v_actor, false)
      else v_update is not null and exists (
        select 1 from public.dc_task_assignees a
        where a.task_id = p_task_id and a.team_member_id = v_actor
      )
    end
  into v_from, v_to, v_allowed
  from (values
    ('start', array['todo'], 'in_progress', 'assignee'),
    ('send_for_review', array['in_progress'], 'in_review', 'assignee'),
    ('approve', array['in_review'], 'done', 'reviewer'),
    ('request_changes', array['in_review'], 'in_progress', 'reviewer'),
    ('complete', array['todo', 'in_progress'], 'done', 'assignee'),
    ('resume', array['blocked', 'waiting_on_client'], 'in_progress', 'assignee'),
    ('wait_on_client', array['todo', 'in_progress'], 'waiting_on_client', 'assignee'),
    ('block', array['todo', 'in_progress', 'in_review'], 'blocked', 'assignee'),
    ('reopen', array['done'], 'in_progress', 'raiser'),
    ('cancel', array['todo', 'in_progress', 'in_review', 'waiting_on_client', 'blocked'], 'cancelled', 'raiser')
  ) as r (action, from_statuses, to_status, who)
  where r.action = p_action;

  if not found then
    raise exception 'Unknown action.';
  end if;
  if not v_task.status = any (v_from) then
    raise exception 'This action is not possible now. Refresh and try again.';
  end if;
  if not v_allowed then
    raise exception 'You are not allowed to do this on this task.';
  end if;
  if p_action = 'complete' and v_task.reviewer_id is not null and not v_is_manager then
    raise exception 'This task has a reviewer: send it for review.';
  end if;
  if p_action in ('complete', 'approve') then
    if p_override is not null and p_override not in ('complete_anyway', 'leave_open') then
      raise exception 'Unknown override.';
    end if;
    if p_override = 'complete_anyway' and v_update is distinct from 'all' then
      raise exception 'Your role cannot complete a task with open items.';
    end if;
    if p_override = 'leave_open' and not public.dc_is_admin() then
      raise exception 'Only an admin can leave subtasks open.';
    end if;

    select string_agg(t.key, ', ' order by t.key) into v_blockers
    from public.dc_task_dependencies d
    join public.dc_tasks t on t.id = d.depends_on_id
    where d.task_id = p_task_id and t.status not in ('done', 'cancelled');
    select string_agg(t.key, ', ' order by t.key) into v_subtasks
    from public.dc_tasks t
    where t.parent_id = p_task_id and t.status not in ('done', 'cancelled');

    if p_override in ('complete_anyway', 'leave_open') then
      v_subtasks := null;
    end if;
    if p_override = 'complete_anyway' then
      v_blockers := null;
    end if;

    if v_blockers is not null or v_subtasks is not null then
      raise exception '%', 'Cannot complete ' || coalesce(v_task.key, 'this task') || ' yet.'
        || coalesce(' Open blockers: ' || v_blockers || '.', '')
        || coalesce(' Open subtasks: ' || v_subtasks || '.', '')
        using detail = trim('open_items' || case when v_blockers is not null then ' blockers' else '' end
          || case when v_subtasks is not null then ' subtasks' else '' end);
    end if;
  end if;
  if p_action = 'send_for_review' and v_reviewer is null then
    raise exception 'Pick a reviewer first.';
  end if;
  if p_action in ('request_changes', 'wait_on_client', 'block', 'reopen', 'cancel') and v_note is null then
    raise exception 'A reason is required.';
  end if;

  update public.dc_tasks
  set status = v_to,
      reviewer_id = case when p_action = 'send_for_review' then v_reviewer else reviewer_id end,
      blocked_reason = case when p_action = 'block' then v_note end,
      waiting_note = case when p_action = 'wait_on_client' then v_note end,
      started_at = case when v_to = 'in_progress' then coalesce(started_at, now()) else started_at end,
      cancelled_at = case when p_action = 'cancel' then now() else cancelled_at end,
      reopened_count = reopened_count + case when p_action = 'reopen' then 1 else 0 end
  where id = p_task_id;

  insert into public.dc_task_activity (task_id, actor_id, action, field, old_value, new_value)
  values (p_task_id, v_actor, p_action, 'status', v_task.status, v_to);
  if v_note is not null then
    insert into public.dc_task_activity (task_id, actor_id, action, field, new_value)
    values (p_task_id, v_actor, p_action, 'note', v_note);
  end if;
  if p_override is not null and p_action in ('complete', 'approve') then
    insert into public.dc_task_activity (task_id, actor_id, action, field, new_value)
    values (p_task_id, v_actor, p_action, 'override', p_override);
  end if;

  if p_action = 'request_changes' then
    insert into public.dc_task_comments (task_id, author_team_member_id, body)
    values (coalesce(v_task.parent_id, v_task.id), v_actor, v_note);
  end if;
end;
$$;

-- Change the due date. An overdue task needs a reason
create or replace function public.dc_task_reschedule(p_task_id uuid, p_due_at timestamptz, p_due_has_time boolean, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_task public.dc_tasks%rowtype;
  v_reason text := nullif(btrim(p_reason), '');
begin
  select * into v_task from public.dc_tasks where id = p_task_id for update;
  if not found then
    raise exception 'Task not found.';
  end if;

  if not public.dc_can_edit_task_checklist(p_task_id) then
    raise exception 'You are not allowed to change this due date.';
  end if;
  if v_task.status in ('done', 'cancelled') then
    raise exception 'This task is closed. Refresh and try again.';
  end if;
  if v_task.due_at < now() and v_reason is null then
    raise exception 'A reason is required for an overdue task.';
  end if;

  -- The task_activity trigger records the old and new due date.
  update public.dc_tasks set due_at = p_due_at, due_has_time = p_due_has_time where id = p_task_id;

  if v_reason is not null then
    insert into public.dc_task_activity (task_id, actor_id, action, field, new_value)
    values (p_task_id, public.dc_current_team_member_id(), 'reschedule', 'reason', v_reason);
  end if;
end;
$$;

-- Status fields change only through task_transition
create or replace function public.dc_guard_task_workflow()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if current_user = 'authenticated' and public.dc_permission('tasks', 'update') is distinct from 'all' and (
    (old.status, old.reviewer_id, old.reopened_count, old.completed_at, old.cancelled_at,
      old.created_by_team_member_id)
    is distinct from
    (new.status, new.reviewer_id, new.reopened_count, new.completed_at, new.cancelled_at,
      new.created_by_team_member_id)
  ) then
    raise exception 'Use the task action buttons to change this.';
  end if;

  new.version := old.version + 1;
  return new;
end;
$$;

-- Who gets a lead when no rule fits
create or replace function public.dc_crm_fallback_owner()
returns uuid
language sql
stable security definer
set search_path = public
as $$
  select coalesce(
    (select fallback_owner_id from public.dc_crm_settings where id),
    (select t.id from public.dc_team_members t join public.dc_roles r on r.id = t.role_id and r.is_admin
      order by t.created_at limit 1)
  );
$$;

-- Leads and clients with the same phone number or email
create or replace function public.dc_crm_find_duplicates(p_phone_e164 text, p_email text, p_exclude_lead_id uuid default null)
returns table(kind text, id uuid, name text, stage text, owner_name text)
language sql
stable security definer
set search_path = public
as $$
  select 'lead', l.id, l.name, l.stage, t.member_name
  from public.dc_leads l
  left join public.dc_team_members t on t.id = l.owner_id
  where public.dc_permission('leads', 'read') is not null
    and l.deleted_at is null
    and (p_exclude_lead_id is null or l.id <> p_exclude_lead_id)
    and (
      (coalesce(p_phone_e164, '') <> '' and l.phone_e164 = p_phone_e164)
      or (coalesce(p_email, '') <> '' and lower(l.email) = lower(trim(p_email)))
    )
  union all
  select 'client', c.id, c.client_name, null, t.member_name
  from public.dc_clients c
  left join public.dc_team_members t on t.id = c.account_owner_id
  where public.dc_permission('leads', 'read') is not null
    and (
      (length(public.dc_crm_phone_digits(p_phone_e164)) = 10
        and public.dc_crm_phone_digits(c.mobile_number) = public.dc_crm_phone_digits(p_phone_e164))
      or (coalesce(p_email, '') <> '' and lower(c.email) = lower(trim(p_email)))
    )
  limit 5;
$$;

-- Put two leads together
create or replace function public.dc_crm_merge_leads(p_survivor_id uuid, p_other_id uuid, p_fields jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.dc_leads%rowtype;
begin
  if public.dc_permission('leads', 'assign') is null then
    raise exception 'Your role cannot merge leads.';
  end if;
  if not public.dc_crm_can_edit_lead(p_survivor_id) or not public.dc_crm_can_edit_lead(p_other_id) then
    raise exception 'One of these leads is missing, deleted or not yours to change.';
  end if;
  if p_survivor_id = p_other_id then
    raise exception 'Pick a different lead to merge with.';
  end if;
  if exists (select 1 from public.dc_leads where id = p_other_id and converted_client_id is not null) then
    raise exception 'The other lead is already converted.';
  end if;

  r := jsonb_populate_record(null::public.dc_leads, coalesce(p_fields, '{}'));

  update public.dc_leads l set
    name = coalesce(r.name, l.name),
    company = coalesce(r.company, l.company),
    email = coalesce(r.email, l.email),
    phone = coalesce(r.phone, l.phone),
    phone_e164 = coalesce(r.phone_e164, l.phone_e164),
    source = coalesce(r.source, l.source),
    campaign = coalesce(r.campaign, l.campaign),
    industry = coalesce(r.industry, l.industry),
    city = coalesce(r.city, l.city),
    expected_value_monthly = coalesce(r.expected_value_monthly, l.expected_value_monthly),
    deal_type = coalesce(r.deal_type, l.deal_type),
    -- Keep the survivor's site, else take the other lead's.
    website = coalesce(r.website, l.website, o.website),
    service_interest = coalesce(r.service_interest, l.service_interest),
    owner_id = coalesce(r.owner_id, l.owner_id),
    tags = (select array(select distinct unnest(l.tags || coalesce(o.tags, '{}'))))
  from public.dc_leads o
  where l.id = p_survivor_id and o.id = p_other_id;

  if not found then
    raise exception 'Lead not found.';
  end if;

  update public.dc_lead_notes set lead_id = p_survivor_id where lead_id = p_other_id;
  update public.dc_lead_tasks set lead_id = p_survivor_id where lead_id = p_other_id;
  update public.dc_lead_meetings set lead_id = p_survivor_id where lead_id = p_other_id;
  update public.dc_lead_calls set lead_id = p_survivor_id where lead_id = p_other_id;
  update public.dc_lead_follow_ups set lead_id = p_survivor_id where lead_id = p_other_id;
  update public.dc_lead_stage_history set lead_id = p_survivor_id where lead_id = p_other_id;

  update public.dc_leads set deleted_at = now(), deleted_by = public.dc_current_team_member_id()
  where id = p_other_id;

  perform public.dc_crm_audit('lead', p_survivor_id, 'merged', p_other_id::text, p_survivor_id::text);
end;
$$;

-- Change many leads at once
create or replace function public.dc_crm_bulk_update_leads(p_ids uuid[], p_action text, p_value text default null, p_lost_reason text default null)
returns integer
language plpgsql
set search_path = public
as $$
declare
  v_count integer := 0;
  v_actor uuid := public.dc_current_team_member_id();
begin
  if public.dc_permission('leads', 'read') is null then
    raise exception 'Your role cannot open leads.';
  end if;

  if p_action = 'stage' then
    update public.dc_leads
    set stage = p_value,
        lost_reason = case when p_value in ('lost', 'junk') then coalesce(p_lost_reason, lost_reason) else lost_reason end
    where id = any(p_ids)
      and deleted_at is null
      and stage is distinct from p_value
      and not (stage = 'won' and converted_client_id is not null)
      and (p_value not in ('proposal_sent', 'negotiation', 'won') or expected_value_monthly is not null);
    get diagnostics v_count = row_count;

  elsif p_action = 'owner' then
    if public.dc_permission('leads', 'assign') is null then
      raise exception 'Your role cannot give leads to someone else.';
    end if;
    update public.dc_leads set owner_id = p_value::uuid
    where id = any(p_ids) and deleted_at is null and owner_id is distinct from p_value::uuid;
    get diagnostics v_count = row_count;

  elsif p_action = 'tag' then
    update public.dc_leads
    set tags = array_append(tags, trim(p_value))
    where id = any(p_ids) and deleted_at is null and not (trim(p_value) = any(tags));
    get diagnostics v_count = row_count;

  elsif p_action in ('delete', 'restore') then
    if public.dc_permission('leads', 'delete') is null then
      raise exception 'Your role cannot delete or restore leads.';
    end if;
    update public.dc_leads
    set deleted_at = case when p_action = 'delete' then now() end,
        deleted_by = case when p_action = 'delete' then v_actor end
    where id = any(p_ids)
      and (case when p_action = 'delete' then deleted_at is null else deleted_at is not null end);
    get diagnostics v_count = row_count;

  else
    raise exception 'Unknown bulk action: %', p_action;
  end if;

  insert into public.dc_audit_log (entity_type, entity_id, field, old_value, new_value, actor_id)
  values ('lead_bulk', null, p_action, v_count || ' of ' || coalesce(array_length(p_ids, 1), 0), p_value, v_actor);

  return v_count;
end;
$$;

-- Make a client, and a project if wanted, from a won lead
create or replace function public.dc_convert_lead_to_client(p_lead_id uuid, p_client jsonb, p_project jsonb default null, p_existing_client_id uuid default null)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lead public.dc_leads%rowtype;
  v_client_id uuid;
  v_project_id uuid;
  v_manager uuid;
  v_type text;
begin
  select * into v_lead from public.dc_leads where id = p_lead_id and deleted_at is null;
  if not found or not public.dc_crm_can_edit_lead(p_lead_id) then
    raise exception 'Lead not found or you cannot convert it.';
  end if;
  if v_lead.stage <> 'won' then
    raise exception 'Only Won leads can be converted.';
  end if;
  if v_lead.converted_client_id is not null then
    raise exception 'This lead is already converted.';
  end if;

  if p_existing_client_id is not null then
    update public.dc_clients
    set source_lead_id = coalesce(source_lead_id, p_lead_id),
        account_owner_id = coalesce(account_owner_id, v_lead.owner_id)
    where id = p_existing_client_id
    returning id into v_client_id;
    if v_client_id is null then
      raise exception 'Client not found.';
    end if;
  else
    if coalesce(trim(p_client ->> 'client_name'), '') = '' then
      raise exception 'Client name is required.';
    end if;
    insert into public.dc_clients (
      client_name, primary_contact_name, mobile_number, email, website_name,
      services, retainer_monthly, account_owner_id, source_lead_id, lifecycle
    ) values (
      trim(p_client ->> 'client_name'),
      nullif(trim(coalesce(p_client ->> 'primary_contact_name', '')), ''),
      nullif(trim(coalesce(p_client ->> 'mobile_number', '')), ''),
      nullif(lower(trim(coalesce(p_client ->> 'email', ''))), ''),
      nullif(trim(coalesce(p_client ->> 'website_name', '')), ''),
      coalesce(array(select jsonb_array_elements_text(p_client -> 'services')), '{}'),
      nullif(p_client ->> 'retainer_monthly', '')::numeric,
      coalesce(nullif(p_client ->> 'account_owner_id', '')::uuid, v_lead.owner_id),
      p_lead_id,
      'onboarding'
    )
    returning id into v_client_id;
  end if;

  if p_project is not null then
    v_type := p_project ->> 'type';
    v_manager := nullif(p_project ->> 'manager_id', '')::uuid;
    if v_manager is null or coalesce(trim(p_project ->> 'project_name'), '') = '' then
      raise exception 'Project name and project manager are required.';
    end if;

    if v_type = 'social' then
      insert into public.dc_sm_projects (project_name, client_id, manager_id)
      values (trim(p_project ->> 'project_name'), v_client_id, v_manager)
      returning id into v_project_id;
      insert into public.dc_sm_project_team_members (project_id, member_id)
      select v_project_id, id from public.dc_fetch_admins() where id <> v_manager;
    elsif v_type = 'website' then
      insert into public.dc_dev_projects (project_name, client_id, manager_id, status)
      values (trim(p_project ->> 'project_name'), v_client_id, v_manager, 'active')
      returning id into v_project_id;
      insert into public.dc_dev_project_team_members (project_id, member_id)
      select v_project_id, id from public.dc_fetch_admins() where id <> v_manager;
    elsif v_type = 'ads' then
      insert into public.dc_other_projects (project_name, client_id, manager_id)
      values (trim(p_project ->> 'project_name'), v_client_id, v_manager)
      returning id into v_project_id;
      insert into public.dc_other_project_team_members (project_id, member_id)
      select v_project_id, id from public.dc_fetch_admins() where id <> v_manager;
    else
      raise exception 'Unknown project type: %', v_type;
    end if;
  end if;

  update public.dc_leads set converted_client_id = v_client_id, converted_at = now() where id = p_lead_id;
  perform public.dc_crm_audit('lead', p_lead_id, 'converted', null, v_client_id::text);
  return v_client_id;
end;
$$;

-- Rules for a lead: who may change the owner or delete it, lost reason, deal value
create or replace function public.dc_leads_before_write()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_actor uuid := public.dc_current_team_member_id();
  v_stage_changed boolean := true;
  v_delete_fields text[] := array['deleted_at', 'deleted_by', 'updated_at'];
begin
  if tg_op = 'UPDATE' then
    v_stage_changed := new.stage is distinct from old.stage;
  end if;

  if tg_op = 'INSERT' then
    new.created_by := coalesce(new.created_by, v_actor);
    new.stage_changed_at := now();
    if new.owner_id is null then
      new.owner_id := coalesce(
        public.dc_crm_pick_owner(new.source, new.campaign, new.city, new.service_interest),
        public.dc_crm_fallback_owner(),
        v_actor
      );
    end if;
  else
    if current_user = 'authenticated' then
      if new.owner_id is distinct from old.owner_id and public.dc_permission('leads', 'assign') is null then
        raise exception 'Your role cannot give a lead to someone else.';
      end if;
      if new.deleted_at is distinct from old.deleted_at and not public.dc_crm_reaches_lead('delete', old.owner_id) then
        raise exception 'Your role cannot delete or restore this lead.';
      end if;
      if to_jsonb(new) - v_delete_fields is distinct from to_jsonb(old) - v_delete_fields
        and not public.dc_crm_reaches_lead('update', old.owner_id) then
        raise exception 'Your role cannot change this lead.';
      end if;
    end if;
    if v_stage_changed then
      new.stage_changed_at := now();
      if old.stage = 'won' and old.converted_client_id is not null then
        raise exception 'A converted lead stays Won.';
      end if;
      if old.stage in ('lost', 'junk') and new.stage not in ('lost', 'junk') then
        new.lost_reason := null;
        new.lost_note := null;
      end if;
    end if;
  end if;

  if v_stage_changed then
    if new.stage in ('lost', 'junk') and new.lost_reason is null then
      raise exception 'A lost reason is required for Lost and Junk.';
    end if;
    if new.stage in ('proposal_sent', 'negotiation', 'won') and new.expected_value_monthly is null then
      raise exception 'Deal value is required from Proposal Sent onward.';
    end if;
  end if;

  return new;
end;
$$;

-- A new person on the team of a production plan. Every admin is put on every plan, so they are not told
create or replace function public.dc_notify_plan_member()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.dc_current_team_member_id();
begin
  insert into public.dc_notifications (recipient_id, type, actor_team_member_id, production_plan_id)
  select m.id, 'plan_assigned', v_actor, new.production_plan_id
  from public.dc_team_members m
  where m.id = new.member_id and m.id <> v_actor
    and m.role_id is distinct from (select id from public.dc_roles where is_admin);
  return null;
exception when others then
  raise warning 'A notification about a plan failed: %', sqlerrm;
  return null;
end;
$$;

-- Content of a production plan that was rejected, or the last approval that the whole plan waited for.
-- For the manager, the shoot incharge and the team of the plan, without the admins who are on every plan
create or replace function public.dc_notify_plan_approvals()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.dc_current_team_member_id();
  v_client uuid := public.dc_current_profile_client_id();
  v_old text[] := array[old.manager_approval, old.shoot_incharge_approval, old.client_approval];
  v_new text[] := array[new.manager_approval, new.shoot_incharge_approval, new.client_approval];
  v_type text;
begin
  if cardinality(array_positions(v_new, 'rejected')) > cardinality(array_positions(v_old, 'rejected')) then
    v_type := 'content_rejected';
  elsif 'approved' = all (v_new) and not 'approved' = all (v_old) and not exists (
    select 1
    from public.dc_production_plan_items i
    where i.production_plan_id = new.production_plan_id
      and not 'approved' = all (array[i.manager_approval, i.shoot_incharge_approval, i.client_approval])
  ) then
    v_type := 'plan_approved';
  end if;
  if v_type is null or coalesce(v_actor, v_client) is null then
    return null;
  end if;

  insert into public.dc_notifications (recipient_id, type, actor_team_member_id, actor_client_id, production_plan_id, text)
  select person.id, v_type, v_actor, v_client, new.production_plan_id, case when v_type = 'content_rejected' then new.item_name end
  from (
    select manager_id as id from public.dc_production_plans where id = new.production_plan_id
    union select shoot_incharge_id from public.dc_production_plans where id = new.production_plan_id
    union
    select s.member_id
    from public.dc_production_plan_team_members s
    join public.dc_team_members m on m.id = s.member_id
      and m.role_id is distinct from (select id from public.dc_roles where is_admin)
    where s.production_plan_id = new.production_plan_id and s.ended_at is null
  ) person
  where person.id is not null and person.id is distinct from v_actor;
  return null;
exception when others then
  raise warning 'A notification about plan content failed: %', sqlerrm;
  return null;
end;
$$;

-- A shoot that is booked, moved or cancelled: everyone who may change shoots, and the shoot incharge of its plan
create or replace function public.dc_notify_shoot()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.dc_current_team_member_id();
  v_client uuid := public.dc_current_profile_client_id();
  v_type text;
begin
  if tg_op = 'INSERT' then
    v_type := 'shoot_booked';
  elsif new.status = 'cancelled' and old.status <> 'cancelled' then
    v_type := 'shoot_cancelled';
  elsif (new.shoot_date, new.start_time, new.end_time) is distinct from (old.shoot_date, old.start_time, old.end_time) then
    v_type := 'shoot_moved';
  end if;
  if v_type is null or coalesce(v_actor, v_client) is null then
    return null;
  end if;

  insert into public.dc_notifications (recipient_id, type, actor_team_member_id, actor_client_id, shoot_booking_id)
  select m.id, v_type, v_actor, v_client, new.id
  from public.dc_team_members m
  where m.id is distinct from v_actor
    and (public.dc_member_permission(m.id, 'shoots', 'update') is not null
      or m.id = (select shoot_incharge_id from public.dc_production_plans where id = new.production_plan_id));
  return null;
exception when others then
  raise warning 'A notification about a shoot failed: %', sqlerrm;
  return null;
end;
$$;

-- New triggers

create or replace trigger set_updated_at before update on public.dc_roles
  for each row execute function public.dc_handle_updated_at();
create or replace trigger keep_one_admin_on_change after update on public.dc_team_members
  for each row when (old.role_id is distinct from new.role_id) execute function public.dc_keep_one_admin();
create or replace trigger keep_one_admin_on_delete after delete on public.dc_team_members
  for each row execute function public.dc_keep_one_admin();
create or replace trigger set_created_by before insert or update on public.dc_clients
  for each row execute function public.dc_set_created_by();
create or replace trigger set_created_by before insert or update on public.dc_sm_projects
  for each row execute function public.dc_set_created_by();
create or replace trigger set_created_by before insert or update on public.dc_dev_projects
  for each row execute function public.dc_set_created_by();
create or replace trigger set_created_by before insert or update on public.dc_other_projects
  for each row execute function public.dc_set_created_by();
create or replace trigger set_created_by before insert or update on public.dc_production_plans
  for each row execute function public.dc_set_created_by();
create or replace trigger check_post_project before update of project_id on public.dc_posts
  for each row execute function public.dc_check_post_project();
create or replace trigger set_created_by before insert or update on public.dc_posts
  for each row execute function public.dc_set_created_by();

-- Who may see and change what: the old rules go, the new ones come

drop policy if exists "Admins manage assignment rules" on public.dc_assignment_rules;
drop policy if exists "CRM managers read assignment rules" on public.dc_assignment_rules;
drop policy if exists "Team change assignment rules" on public.dc_assignment_rules;
drop policy if exists "Team read assignment rules" on public.dc_assignment_rules;
drop policy if exists "CRM insert own audit rows" on public.dc_audit_log;
drop policy if exists "CRM read audit log" on public.dc_audit_log;
drop policy if exists "Team insert own audit rows" on public.dc_audit_log;
drop policy if exists "Team read audit log" on public.dc_audit_log;
drop policy if exists "Managers manage clients" on public.dc_clients;
drop policy if exists "Team create clients" on public.dc_clients;
drop policy if exists "Team delete clients" on public.dc_clients;
drop policy if exists "Team read clients" on public.dc_clients;
drop policy if exists "Team update clients" on public.dc_clients;
drop policy if exists "Admins manage crm picklists" on public.dc_crm_picklists;
drop policy if exists "Team change crm picklists" on public.dc_crm_picklists;
drop policy if exists "Admins update crm settings" on public.dc_crm_settings;
drop policy if exists "Team update crm settings" on public.dc_crm_settings;
drop policy if exists "Creators add dev project team members" on public.dc_dev_project_team_members;
drop policy if exists "Managers manage dev project team members" on public.dc_dev_project_team_members;
drop policy if exists "Team manage dev project team members" on public.dc_dev_project_team_members;
drop policy if exists "Team create dev projects" on public.dc_dev_projects;
drop policy if exists "Team delete dev projects" on public.dc_dev_projects;
drop policy if exists "Team read dev projects" on public.dc_dev_projects;
drop policy if exists "Team update dev projects" on public.dc_dev_projects;
drop policy if exists "Growth ad accounts team all" on public.dc_growth_ad_accounts;
drop policy if exists "Growth ad accounts team connect" on public.dc_growth_ad_accounts;
drop policy if exists "Growth ad accounts team read" on public.dc_growth_ad_accounts;
drop policy if exists "Managers change benchmarks" on public.dc_growth_benchmarks;
drop policy if exists "Propose benchmarks" on public.dc_growth_benchmarks;
drop policy if exists "Team decide on benchmarks" on public.dc_growth_benchmarks;
drop policy if exists "Growth organic accounts team all" on public.dc_growth_organic_accounts;
drop policy if exists "Growth organic accounts team connect" on public.dc_growth_organic_accounts;
drop policy if exists "Growth organic accounts team read" on public.dc_growth_organic_accounts;
drop policy if exists "CRM read lead calls" on public.dc_lead_calls;
drop policy if exists "CRM write lead calls" on public.dc_lead_calls;
drop policy if exists "Team read lead calls" on public.dc_lead_calls;
drop policy if exists "Team write lead calls" on public.dc_lead_calls;
drop policy if exists "CRM read lead follow ups" on public.dc_lead_follow_ups;
drop policy if exists "CRM write lead follow ups" on public.dc_lead_follow_ups;
drop policy if exists "Team read lead follow ups" on public.dc_lead_follow_ups;
drop policy if exists "Team write lead follow ups" on public.dc_lead_follow_ups;
drop policy if exists "CRM read lead meetings" on public.dc_lead_meetings;
drop policy if exists "CRM write lead meetings" on public.dc_lead_meetings;
drop policy if exists "Team read lead meetings" on public.dc_lead_meetings;
drop policy if exists "Team write lead meetings" on public.dc_lead_meetings;
drop policy if exists "CRM add lead notes" on public.dc_lead_notes;
drop policy if exists "CRM delete own lead notes" on public.dc_lead_notes;
drop policy if exists "CRM edit own lead notes" on public.dc_lead_notes;
drop policy if exists "CRM read lead notes" on public.dc_lead_notes;
drop policy if exists "Team add lead notes" on public.dc_lead_notes;
drop policy if exists "Team delete own lead notes" on public.dc_lead_notes;
drop policy if exists "Team edit own lead notes" on public.dc_lead_notes;
drop policy if exists "Team read lead notes" on public.dc_lead_notes;
drop policy if exists "CRM read stage history" on public.dc_lead_stage_history;
drop policy if exists "Team read stage history" on public.dc_lead_stage_history;
drop policy if exists "CRM read lead tasks" on public.dc_lead_tasks;
drop policy if exists "CRM write lead tasks" on public.dc_lead_tasks;
drop policy if exists "Team read lead tasks" on public.dc_lead_tasks;
drop policy if exists "Team write lead tasks" on public.dc_lead_tasks;
drop policy if exists "Admins hard delete leads" on public.dc_leads;
drop policy if exists "CRM admins hard delete leads" on public.dc_leads;
drop policy if exists "CRM insert leads" on public.dc_leads;
drop policy if exists "CRM read leads" on public.dc_leads;
drop policy if exists "CRM update leads" on public.dc_leads;
drop policy if exists "Team create leads" on public.dc_leads;
drop policy if exists "Team read leads" on public.dc_leads;
drop policy if exists "Team update leads" on public.dc_leads;
drop policy if exists "Team read own notifications" on public.dc_notifications;
drop policy if exists "Creators add other project team members" on public.dc_other_project_team_members;
drop policy if exists "Managers manage other project team members" on public.dc_other_project_team_members;
drop policy if exists "Team manage other project team members" on public.dc_other_project_team_members;
drop policy if exists "Team create other projects" on public.dc_other_projects;
drop policy if exists "Team delete other projects" on public.dc_other_projects;
drop policy if exists "Team read other projects" on public.dc_other_projects;
drop policy if exists "Team update other projects" on public.dc_other_projects;
drop policy if exists "Admins delete post approval requests" on public.dc_post_approval_requests;
drop policy if exists "Reviewers update post approval requests" on public.dc_post_approval_requests;
drop policy if exists "Team raise post approval requests" on public.dc_post_approval_requests;
drop policy if exists "Team read post approval requests" on public.dc_post_approval_requests;
drop policy if exists "Team create posts" on public.dc_posts;
drop policy if exists "Team delete posts" on public.dc_posts;
drop policy if exists "Team read posts" on public.dc_posts;
drop policy if exists "Team update posts" on public.dc_posts;
drop policy if exists "Team add production plan items" on public.dc_production_plan_items;
drop policy if exists "Team delete production plan items" on public.dc_production_plan_items;
drop policy if exists "Team manage production plan items" on public.dc_production_plan_items;
drop policy if exists "Team read production plan items" on public.dc_production_plan_items;
drop policy if exists "Team update production plan items" on public.dc_production_plan_items;
drop policy if exists "Admins manage production plan team members" on public.dc_production_plan_team_members;
drop policy if exists "Creators add production plan team members" on public.dc_production_plan_team_members;
drop policy if exists "Team manage production plan team members" on public.dc_production_plan_team_members;
drop policy if exists "Admins manage production plans" on public.dc_production_plans;
drop policy if exists "Plan managers share production plans" on public.dc_production_plans;
drop policy if exists "Team create production plans" on public.dc_production_plans;
drop policy if exists "Team delete production plans" on public.dc_production_plans;
drop policy if exists "Team read production plans" on public.dc_production_plans;
drop policy if exists "Team update production plans" on public.dc_production_plans;
drop policy if exists "Admins manage roles except the admin role" on public.dc_roles;
drop policy if exists "Team read roles" on public.dc_roles;
drop policy if exists "Team delete shoot bookings" on public.dc_shoot_bookings;
drop policy if exists "Team edit shoot bookings" on public.dc_shoot_bookings;
drop policy if exists "Team read shoot bookings" on public.dc_shoot_bookings;
drop policy if exists "Creators add sm project team members" on public.dc_sm_project_team_members;
drop policy if exists "Managers manage sm project team members" on public.dc_sm_project_team_members;
drop policy if exists "Team manage sm project team members" on public.dc_sm_project_team_members;
drop policy if exists "Team create sm projects" on public.dc_sm_projects;
drop policy if exists "Team delete sm projects" on public.dc_sm_projects;
drop policy if exists "Team read sm projects" on public.dc_sm_projects;
drop policy if exists "Team update sm projects" on public.dc_sm_projects;
drop policy if exists "Team delete task comments" on public.dc_task_comments;
drop policy if exists "Team update task comments" on public.dc_task_comments;
drop policy if exists "Delete own and shared task views" on public.dc_task_saved_views;
drop policy if exists "Owner or manager delete task views" on public.dc_task_saved_views;
drop policy if exists "Team create own task views" on public.dc_task_saved_views;
drop policy if exists "Team read own and shared task views" on public.dc_task_saved_views;
drop policy if exists "Team create tasks" on public.dc_tasks;
drop policy if exists "Team delete tasks" on public.dc_tasks;
drop policy if exists "Team read tasks" on public.dc_tasks;
drop policy if exists "Team update tasks" on public.dc_tasks;
drop policy if exists "Admins manage team members" on public.dc_team_members;

create policy "Team read roles" on public.dc_roles for select to authenticated
  using ((select public.dc_is_team_profile()));
create policy "Admins manage roles except the admin role" on public.dc_roles for all to authenticated
  using ((select public.dc_is_admin()) and not is_admin);

create policy "Admins manage team members" on public.dc_team_members for all to authenticated
  using ((select public.dc_is_admin()));

create policy "Team read clients" on public.dc_clients for select to authenticated
  using ((select public.dc_permission('clients', 'read')) = 'all'
    or ((select public.dc_permission('clients', 'read')) = 'own' and created_by = (select public.dc_current_team_member_id()))
    or (select public.dc_permission('leads', 'read')) is not null
    or id in (select public.dc_my_client_ids()));
create policy "Team create clients" on public.dc_clients for insert to authenticated
  with check ((select public.dc_permission('clients', 'create')) is not null);
create policy "Team update clients" on public.dc_clients for update to authenticated
  using (((select public.dc_permission('clients', 'update')) = 'all'
      and ((select public.dc_permission('clients', 'read')) = 'all' or created_by = (select public.dc_current_team_member_id()) or id in (select public.dc_my_client_ids())))
    or ((select public.dc_permission('clients', 'update')) = 'own' and created_by = (select public.dc_current_team_member_id())));
create policy "Team delete clients" on public.dc_clients for delete to authenticated
  using (((select public.dc_permission('clients', 'delete')) = 'all'
      and ((select public.dc_permission('clients', 'read')) = 'all' or created_by = (select public.dc_current_team_member_id()) or id in (select public.dc_my_client_ids())))
    or ((select public.dc_permission('clients', 'delete')) = 'own' and created_by = (select public.dc_current_team_member_id())));

create policy "Team read sm projects" on public.dc_sm_projects for select to authenticated
  using ((select public.dc_permission('projects', 'read')) = 'all'
    or ((select public.dc_permission('projects', 'read')) = 'own' and (
      (select public.dc_current_team_member_id()) in (manager_id, created_by) or id in (select public.dc_my_project_ids())))
    or (exists (select 1 from public.dc_tasks t where t.sm_project_id = dc_sm_projects.id)));
create policy "Team create sm projects" on public.dc_sm_projects for insert to authenticated
  with check ((select public.dc_permission('projects', 'create')) is not null);
create policy "Team update sm projects" on public.dc_sm_projects for update to authenticated
  using ((((select public.dc_permission('projects', 'update')) = 'all' or (select public.dc_permission('projects', 'socials')) is not null)
      and ((select public.dc_permission('projects', 'read')) = 'all' or id in (select public.dc_my_project_ids())))
    or ((select public.dc_permission('projects', 'update')) = 'own' and created_by = (select public.dc_current_team_member_id()))
    or ((select public.dc_permission('projects', 'read')) is not null and manager_id = (select public.dc_current_team_member_id())))
  with check ((select public.dc_is_team_profile()));
create policy "Team delete sm projects" on public.dc_sm_projects for delete to authenticated
  using (((select public.dc_permission('projects', 'delete')) = 'all'
      and ((select public.dc_permission('projects', 'read')) = 'all' or id in (select public.dc_my_project_ids())))
    or ((select public.dc_permission('projects', 'delete')) = 'own' and created_by = (select public.dc_current_team_member_id())));

create policy "Team manage sm project team members" on public.dc_sm_project_team_members for all to authenticated
  using (((select public.dc_permission('projects', 'update')) = 'all'
      and ((select public.dc_permission('projects', 'read')) = 'all' or project_id in (select public.dc_my_project_ids())))
    or ((select public.dc_permission('projects', 'update')) = 'own'
      and project_id in (select id from public.dc_sm_projects where created_by = (select public.dc_current_team_member_id()))));
create policy "Creators add sm project team members" on public.dc_sm_project_team_members for insert to authenticated
  with check ((select public.dc_permission('projects', 'create')) is not null
    and project_id in (select id from public.dc_sm_projects where created_by = (select public.dc_current_team_member_id())));

create policy "Team read dev projects" on public.dc_dev_projects for select to authenticated
  using ((select public.dc_permission('projects', 'read')) = 'all'
    or ((select public.dc_permission('projects', 'read')) = 'own' and (
      (select public.dc_current_team_member_id()) in (manager_id, created_by) or id in (select public.dc_my_project_ids())))
    or (exists (select 1 from public.dc_tasks t where t.dev_project_id = dc_dev_projects.id)));
create policy "Team create dev projects" on public.dc_dev_projects for insert to authenticated
  with check ((select public.dc_permission('projects', 'create')) is not null);
create policy "Team update dev projects" on public.dc_dev_projects for update to authenticated
  using ((((select public.dc_permission('projects', 'update')) = 'all' or (select public.dc_permission('projects', 'socials')) is not null)
      and ((select public.dc_permission('projects', 'read')) = 'all' or id in (select public.dc_my_project_ids())))
    or ((select public.dc_permission('projects', 'update')) = 'own' and created_by = (select public.dc_current_team_member_id()))
    or ((select public.dc_permission('projects', 'read')) is not null and manager_id = (select public.dc_current_team_member_id())))
  with check ((select public.dc_is_team_profile()));
create policy "Team delete dev projects" on public.dc_dev_projects for delete to authenticated
  using (((select public.dc_permission('projects', 'delete')) = 'all'
      and ((select public.dc_permission('projects', 'read')) = 'all' or id in (select public.dc_my_project_ids())))
    or ((select public.dc_permission('projects', 'delete')) = 'own' and created_by = (select public.dc_current_team_member_id())));

create policy "Team manage dev project team members" on public.dc_dev_project_team_members for all to authenticated
  using (((select public.dc_permission('projects', 'update')) = 'all'
      and ((select public.dc_permission('projects', 'read')) = 'all' or project_id in (select public.dc_my_project_ids())))
    or ((select public.dc_permission('projects', 'update')) = 'own'
      and project_id in (select id from public.dc_dev_projects where created_by = (select public.dc_current_team_member_id()))));
create policy "Creators add dev project team members" on public.dc_dev_project_team_members for insert to authenticated
  with check ((select public.dc_permission('projects', 'create')) is not null
    and project_id in (select id from public.dc_dev_projects where created_by = (select public.dc_current_team_member_id())));

create policy "Team read other projects" on public.dc_other_projects for select to authenticated
  using ((select public.dc_permission('projects', 'read')) = 'all'
    or ((select public.dc_permission('projects', 'read')) = 'own' and (
      (select public.dc_current_team_member_id()) in (manager_id, created_by) or id in (select public.dc_my_project_ids())))
    or (exists (select 1 from public.dc_tasks t where t.other_project_id = dc_other_projects.id)));
create policy "Team create other projects" on public.dc_other_projects for insert to authenticated
  with check ((select public.dc_permission('projects', 'create')) is not null);
create policy "Team update other projects" on public.dc_other_projects for update to authenticated
  using ((((select public.dc_permission('projects', 'update')) = 'all' or (select public.dc_permission('projects', 'socials')) is not null)
      and ((select public.dc_permission('projects', 'read')) = 'all' or id in (select public.dc_my_project_ids())))
    or ((select public.dc_permission('projects', 'update')) = 'own' and created_by = (select public.dc_current_team_member_id()))
    or ((select public.dc_permission('projects', 'read')) is not null and manager_id = (select public.dc_current_team_member_id())))
  with check ((select public.dc_is_team_profile()));
create policy "Team delete other projects" on public.dc_other_projects for delete to authenticated
  using (((select public.dc_permission('projects', 'delete')) = 'all'
      and ((select public.dc_permission('projects', 'read')) = 'all' or id in (select public.dc_my_project_ids())))
    or ((select public.dc_permission('projects', 'delete')) = 'own' and created_by = (select public.dc_current_team_member_id())));

create policy "Team manage other project team members" on public.dc_other_project_team_members for all to authenticated
  using (((select public.dc_permission('projects', 'update')) = 'all'
      and ((select public.dc_permission('projects', 'read')) = 'all' or project_id in (select public.dc_my_project_ids())))
    or ((select public.dc_permission('projects', 'update')) = 'own'
      and project_id in (select id from public.dc_other_projects where created_by = (select public.dc_current_team_member_id()))));
create policy "Creators add other project team members" on public.dc_other_project_team_members for insert to authenticated
  with check ((select public.dc_permission('projects', 'create')) is not null
    and project_id in (select id from public.dc_other_projects where created_by = (select public.dc_current_team_member_id())));

create policy "Team read production plans" on public.dc_production_plans for select to authenticated
  using ((select public.dc_permission('productionPlans', 'read')) = 'all'
    or ((select public.dc_permission('productionPlans', 'read')) = 'own' and (
      (select public.dc_current_team_member_id()) in (manager_id, shoot_incharge_id, created_by) or id in (select public.dc_my_plan_ids()))));
create policy "Team create production plans" on public.dc_production_plans for insert to authenticated
  with check ((select public.dc_permission('productionPlans', 'create')) is not null);
create policy "Team update production plans" on public.dc_production_plans for update to authenticated
  using (((select public.dc_permission('productionPlans', 'update')) = 'all'
      and ((select public.dc_permission('productionPlans', 'read')) = 'all' or id in (select public.dc_my_plan_ids())))
    or ((select public.dc_permission('productionPlans', 'update')) = 'own' and created_by = (select public.dc_current_team_member_id()))
    or ((select public.dc_permission('productionPlans', 'read')) is not null and manager_id = (select public.dc_current_team_member_id())))
  with check ((select public.dc_is_team_profile()));
create policy "Team delete production plans" on public.dc_production_plans for delete to authenticated
  using (((select public.dc_permission('productionPlans', 'delete')) = 'all'
      and ((select public.dc_permission('productionPlans', 'read')) = 'all' or id in (select public.dc_my_plan_ids())))
    or ((select public.dc_permission('productionPlans', 'delete')) = 'own' and created_by = (select public.dc_current_team_member_id())));

create policy "Team manage production plan team members" on public.dc_production_plan_team_members for all to authenticated
  using (((select public.dc_permission('productionPlans', 'update')) = 'all'
      and ((select public.dc_permission('productionPlans', 'read')) = 'all' or production_plan_id in (select public.dc_my_plan_ids())))
    or ((select public.dc_permission('productionPlans', 'update')) = 'own'
      and production_plan_id in (select id from public.dc_production_plans where created_by = (select public.dc_current_team_member_id()))));
create policy "Creators add production plan team members" on public.dc_production_plan_team_members for insert to authenticated
  with check ((select public.dc_permission('productionPlans', 'create')) is not null
    and production_plan_id in (select id from public.dc_production_plans where created_by = (select public.dc_current_team_member_id())));

create policy "Team read posts" on public.dc_posts for select to authenticated
  using ((select public.dc_permission('posts', 'read')) = 'all'
    or ((select public.dc_permission('posts', 'read')) = 'own' and (
      created_by = (select public.dc_current_team_member_id()) or project_id in (select public.dc_my_project_ids()))));
create policy "Team create posts" on public.dc_posts for insert to authenticated
  with check (((select public.dc_permission('posts', 'read')) = 'all' or project_id in (select public.dc_my_project_ids()))
    and ((select public.dc_permission('posts', 'approve')) is not null
      or ((select public.dc_permission('posts', 'create')) is not null
        and ((to_be_posted_date + to_be_posted_time::time) >= ((now() at time zone 'Asia/Kolkata') - interval '5 minutes')
          or source_production_plan_item_id in (select id from public.dc_production_plan_items)))));
create policy "Team update posts" on public.dc_posts for update to authenticated
  using (((select public.dc_permission('posts', 'update')) = 'all'
      and ((select public.dc_permission('posts', 'read')) = 'all' or created_by = (select public.dc_current_team_member_id()) or project_id in (select public.dc_my_project_ids())))
    or ((select public.dc_permission('posts', 'update')) = 'own' and created_by = (select public.dc_current_team_member_id())));
create policy "Team delete posts" on public.dc_posts for delete to authenticated
  using (((select public.dc_permission('posts', 'delete')) = 'all'
      and ((select public.dc_permission('posts', 'read')) = 'all' or created_by = (select public.dc_current_team_member_id()) or project_id in (select public.dc_my_project_ids())))
    or ((select public.dc_permission('posts', 'delete')) = 'own' and created_by = (select public.dc_current_team_member_id())));

create policy "Team read production plan items" on public.dc_production_plan_items for select to authenticated
  using ((select public.dc_is_team_profile()) and production_plan_id in (select id from public.dc_production_plans));
create policy "Team add production plan items" on public.dc_production_plan_items for insert to authenticated
  with check ((select public.dc_permission('productionPlans', 'contents')) is not null
    and production_plan_id in (select id from public.dc_production_plans));
create policy "Team update production plan items" on public.dc_production_plan_items for update to authenticated
  using ((select public.dc_is_team_profile()) and production_plan_id in (select id from public.dc_production_plans));
create policy "Team delete production plan items" on public.dc_production_plan_items for delete to authenticated
  using ((select public.dc_permission('productionPlans', 'contents')) is not null
    and production_plan_id in (select id from public.dc_production_plans));

create policy "Team read post approval requests" on public.dc_post_approval_requests for select to authenticated
  using (requested_by_team_member_id = (select public.dc_current_team_member_id())
    or ((select public.dc_permission('posts', 'approve')) is not null
      and ((select public.dc_permission('posts', 'read')) = 'all' or project_id in (select public.dc_my_project_ids()))));
create policy "Team raise post approval requests" on public.dc_post_approval_requests for insert to authenticated
  with check (requested_by_team_member_id = (select public.dc_current_team_member_id())
    and status = 'pending'
    and reviewed_by_team_member_id is null
    and (select public.dc_permission('posts', 'create')) is not null
    and ((select public.dc_permission('posts', 'read')) = 'all' or project_id in (select public.dc_my_project_ids())));
create policy "Reviewers update post approval requests" on public.dc_post_approval_requests for update to authenticated
  using ((select public.dc_permission('posts', 'approve')) is not null
    and ((select public.dc_permission('posts', 'read')) = 'all' or project_id in (select public.dc_my_project_ids())));
create policy "Admins delete post approval requests" on public.dc_post_approval_requests for delete to authenticated
  using ((select public.dc_is_admin()));

create policy "Team read shoot bookings" on public.dc_shoot_bookings for select to authenticated
  using ((select public.dc_permission('shoots', 'read')) is not null);
create policy "Team edit shoot bookings" on public.dc_shoot_bookings for update to authenticated
  using ((select public.dc_permission('shoots', 'update')) is not null);
create policy "Team delete shoot bookings" on public.dc_shoot_bookings for delete to authenticated
  using ((select public.dc_permission('shoots', 'delete')) is not null);

create policy "Team read tasks" on public.dc_tasks for select to authenticated
  using ((select public.dc_permission('tasks', 'read')) = 'all'
    or ((select public.dc_permission('tasks', 'read')) = 'own' and (
      (select public.dc_current_team_member_id()) in (created_by_team_member_id, reviewer_id)
      or public.dc_works_on_task_project(sm_project_id, dev_project_id, other_project_id)
      or public.dc_is_linked_to_task(id, parent_id))));
create policy "Team create tasks" on public.dc_tasks for insert to authenticated
  with check (created_by_team_member_id = (select public.dc_current_team_member_id())
    and (select public.dc_permission('tasks', 'create')) is not null
    and ((select public.dc_permission('tasks', 'read')) = 'all'
      or (parent_id is null and public.dc_works_on_task_project(sm_project_id, dev_project_id, other_project_id))
      or (parent_id is not null and public.dc_can_see_task(parent_id))));
create policy "Team update tasks" on public.dc_tasks for update to authenticated
  using (public.dc_can_edit_task_checklist(id))
  with check ((select public.dc_current_team_member_id()) is not null);
create policy "Team delete tasks" on public.dc_tasks for delete to authenticated
  using (((select public.dc_permission('tasks', 'delete')) = 'all' and public.dc_can_see_task(id))
    or ((select public.dc_permission('tasks', 'delete')) = 'own' and (
      public.dc_manages_task_project(sm_project_id, dev_project_id, other_project_id)
      or (created_by_team_member_id = (select public.dc_current_team_member_id()) and status = 'todo'))));

create policy "Team update task comments" on public.dc_task_comments for update to authenticated
  using (public.dc_can_see_task(task_id)
    and (author_team_member_id = (select public.dc_current_team_member_id()) or (select public.dc_permission('tasks', 'update')) = 'all'))
  with check ((select public.dc_current_team_member_id()) is not null);
create policy "Team delete task comments" on public.dc_task_comments for delete to authenticated
  using (public.dc_can_see_task(task_id)
    and (author_team_member_id = (select public.dc_current_team_member_id()) or (select public.dc_permission('tasks', 'delete')) = 'all'));

create policy "Team read own and shared task views" on public.dc_task_saved_views for select to authenticated
  using ((select public.dc_permission('tasks', 'read')) is not null and (team_member_id = (select public.dc_current_team_member_id()) or shared));
create policy "Team create own task views" on public.dc_task_saved_views for insert to authenticated
  with check ((select public.dc_permission('tasks', 'read')) is not null and team_member_id = (select public.dc_current_team_member_id()));
create policy "Delete own and shared task views" on public.dc_task_saved_views for delete to authenticated
  using ((select public.dc_permission('tasks', 'read')) is not null
    and (team_member_id = (select public.dc_current_team_member_id())
      or (shared and (select public.dc_permission('tasks', 'update')) = 'all')));

create policy "Team read leads" on public.dc_leads for select to authenticated
  using ((deleted_at is null or (select public.dc_permission('leads', 'delete')) = 'all'
      or ((select public.dc_permission('leads', 'delete')) = 'own' and owner_id = (select public.dc_current_team_member_id())))
    and ((select public.dc_permission('leads', 'read')) = 'all'
      or ((select public.dc_permission('leads', 'read')) = 'own' and (owner_id = (select public.dc_current_team_member_id()) or owner_id is null
        or id in (select public.dc_my_lead_ids())))));
create policy "Team create leads" on public.dc_leads for insert to authenticated
  with check ((select public.dc_permission('leads', 'import')) is not null
    or ((select public.dc_permission('leads', 'create')) is not null
      and (owner_id = (select public.dc_current_team_member_id()) or (select public.dc_permission('leads', 'assign')) is not null)));
create policy "Team update leads" on public.dc_leads for update to authenticated
  using (((select public.dc_permission('leads', 'read')) = 'all' or owner_id = (select public.dc_current_team_member_id()) or owner_id is null)
    and ((deleted_at is null and ((select public.dc_permission('leads', 'update')) = 'all'
        or ((select public.dc_permission('leads', 'update')) = 'own' and owner_id = (select public.dc_current_team_member_id()))))
      or (select public.dc_permission('leads', 'delete')) = 'all'
      or ((select public.dc_permission('leads', 'delete')) = 'own' and owner_id = (select public.dc_current_team_member_id()))))
  with check ((select public.dc_permission('leads', 'read')) is not null);
create policy "Admins hard delete leads" on public.dc_leads for delete to authenticated
  using ((select public.dc_is_admin()));

create policy "Team read lead notes" on public.dc_lead_notes for select to authenticated
  using (public.dc_crm_can_view_lead(lead_id));
create policy "Team add lead notes" on public.dc_lead_notes for insert to authenticated
  with check (public.dc_crm_can_edit_lead(lead_id));
create policy "Team edit own lead notes" on public.dc_lead_notes for update to authenticated
  using (public.dc_crm_can_view_lead(lead_id)
    and (author_id = (select public.dc_current_team_member_id()) or (select public.dc_permission('leads', 'delete')) = 'all'))
  with check (public.dc_crm_can_view_lead(lead_id));
create policy "Team delete own lead notes" on public.dc_lead_notes for delete to authenticated
  using (public.dc_crm_can_view_lead(lead_id)
    and (author_id = (select public.dc_current_team_member_id()) or (select public.dc_permission('leads', 'delete')) = 'all'));

create policy "Team read lead follow ups" on public.dc_lead_follow_ups for select to authenticated
  using (public.dc_crm_can_view_lead(lead_id));
create policy "Team write lead follow ups" on public.dc_lead_follow_ups for all to authenticated
  using (public.dc_crm_can_edit_lead(lead_id));

create policy "Team read lead tasks" on public.dc_lead_tasks for select to authenticated
  using (public.dc_crm_can_view_lead(lead_id));
create policy "Team write lead tasks" on public.dc_lead_tasks for all to authenticated
  using (public.dc_crm_can_edit_lead(lead_id));

create policy "Team read lead meetings" on public.dc_lead_meetings for select to authenticated
  using (public.dc_crm_can_view_lead(lead_id));
create policy "Team write lead meetings" on public.dc_lead_meetings for all to authenticated
  using (public.dc_crm_can_edit_lead(lead_id));

create policy "Team read lead calls" on public.dc_lead_calls for select to authenticated
  using (public.dc_crm_can_view_lead(lead_id));
create policy "Team write lead calls" on public.dc_lead_calls for all to authenticated
  using (public.dc_crm_can_edit_lead(lead_id));

create policy "Team read stage history" on public.dc_lead_stage_history for select to authenticated
  using (public.dc_crm_can_view_lead(lead_id));

create policy "Team read assignment rules" on public.dc_assignment_rules for select to authenticated
  using ((select public.dc_permission('crmSettings', 'read')) is not null);
create policy "Team change assignment rules" on public.dc_assignment_rules for all to authenticated
  using ((select public.dc_permission('crmSettings', 'update')) is not null);

create policy "Team change crm picklists" on public.dc_crm_picklists for all to authenticated
  using ((select public.dc_permission('crmSettings', 'update')) is not null);

create policy "Team update crm settings" on public.dc_crm_settings for update to authenticated
  using ((select public.dc_permission('crmSettings', 'update')) is not null);

create policy "Growth ad accounts team read" on public.dc_growth_ad_accounts for select to authenticated
  using ((select public.dc_permission('results', 'read')) is not null);
create policy "Growth ad accounts team connect" on public.dc_growth_ad_accounts for all to authenticated
  using ((select public.dc_permission('results', 'create')) is not null);

create policy "Propose benchmarks" on public.dc_growth_benchmarks for insert to authenticated
  with check (ad_account_id in (select id from public.dc_growth_ad_accounts)
    and (status = 'pending' or (select public.dc_permission('results', 'update')) is not null));
create policy "Team decide on benchmarks" on public.dc_growth_benchmarks for update to authenticated
  using ((select public.dc_permission('results', 'update')) is not null);

create policy "Growth organic accounts team read" on public.dc_growth_organic_accounts for select to authenticated
  using ((select public.dc_permission('results', 'read')) is not null);
create policy "Growth organic accounts team connect" on public.dc_growth_organic_accounts for all to authenticated
  using ((select public.dc_permission('results', 'create')) is not null);

create policy "Team read own notifications" on public.dc_notifications for select to authenticated
  using (recipient_id = (select public.dc_current_team_member_id())
    and case
      when task_id is not null then public.dc_can_see_task(task_id)
      when lead_id is not null then public.dc_crm_can_view_lead(lead_id)
      when production_plan_id is not null then production_plan_id in (select id from public.dc_production_plans)
      when shoot_booking_id is not null then (select public.dc_permission('shoots', 'read')) is not null
      else (select public.dc_permission('leads', 'read')) is not null
    end);

create policy "Team read audit log" on public.dc_audit_log for select to authenticated
  using ((select public.dc_permission('auditLog', 'read')) is not null
    or (entity_type = 'lead' and public.dc_crm_can_view_lead(entity_id))
    or (entity_type = 'client' and ((select public.dc_permission('clients', 'read')) = 'all' or (select public.dc_permission('leads', 'read')) = 'all'
      or ((select public.dc_permission('clients', 'read')) = 'own' and entity_id in (select id from public.dc_clients)))));
create policy "Team insert own audit rows" on public.dc_audit_log for insert to authenticated
  with check ((select public.dc_permission('leads', 'read')) is not null
    and actor_id = (select public.dc_current_team_member_id())
    and entity_type in ('lead_import', 'lead_export', 'lead_bulk'));

grant select, insert, update, delete on public.dc_roles to authenticated;

-- Which of the new functions may be called from outside
revoke execute on function
  public.dc_check_post_project,
  public.dc_crm_reaches_lead,
  public.dc_fetch_admins,
  public.dc_is_admin,
  public.dc_keep_one_admin,
  public.dc_match_team_role,
  public.dc_member_permission,
  public.dc_my_client_ids,
  public.dc_my_lead_ids,
  public.dc_permission,
  public.dc_set_created_by
from public, anon, authenticated;
grant execute on function
  public.dc_crm_reaches_lead,
  public.dc_fetch_admins,
  public.dc_is_admin,
  public.dc_my_client_ids,
  public.dc_my_lead_ids,
  public.dc_permission
to authenticated;

-- Nothing asks these any more. dc_current_team_role and dc_is_delivery_team stay for the old app until step 2
drop function if exists
  public.dc_is_shoot_booking_editor(),
  public.dc_is_task_manager(),
  public.dc_is_crm_admin(),
  public.dc_is_crm_manager(),
  public.dc_is_crm_user();

commit;
