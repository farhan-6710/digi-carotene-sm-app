-- 2 of 4: all functions, then the triggers that call them.
-- "security definer" means: the function runs with full rights, so it checks itself who is asking, and for which
-- organisation. Rows that belong to each other are of one organisation: dc_check_same_organisation makes sure of that.

-- The functions name each other in any order, so Postgres looks inside them only when they run
set check_function_bodies = off;

-- Who is signed in

-- The team member who is signed in. Null while the organisation is paused
create or replace function public.dc_current_team_member_id()
returns uuid
language sql
stable security definer
set search_path = public
as $$
  select t.id
  from public.dc_profiles p
  join public.dc_team_members t on t.id = p.team_member_id
  join public.dc_organisations o on o.id = t.organisation_id and o.is_active
  where p.id = auth.uid();
$$;

-- Is the organisation of the person who is signed in paused? The app says so, because everything else is hidden then
create or replace function public.dc_is_organisation_paused()
returns boolean
language sql
stable security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.dc_profiles p
    left join public.dc_team_members t on t.id = p.team_member_id
    left join public.dc_clients c on c.id = p.client_id
    join public.dc_organisations o on o.id = coalesce(t.organisation_id, c.organisation_id)
    where p.id = auth.uid() and not o.is_active
  );
$$;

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
  where t.organisation_id = public.dc_current_organisation_id()
  order by t.member_name, t.id;
$$;

-- The client who is signed in. Null when the client is switched off, and while the organisation is paused
create or replace function public.dc_current_profile_client_id()
returns uuid
language sql
stable security definer
set search_path = public
as $$
  select p.client_id
  from public.dc_profiles p
  join public.dc_clients c on c.id = p.client_id
  join public.dc_organisations o on o.id = c.organisation_id and o.is_active
  where p.id = auth.uid()
    and c.is_active;
$$;

-- Is a team member signed in?
create or replace function public.dc_is_team_profile()
returns boolean
language sql
stable security definer
set search_path = public
as $$
  select public.dc_current_team_member_id() is not null;
$$;

-- The projects that the member manages or works on. Not those they only created: these open no tasks
create or replace function public.dc_my_work_project_ids()
returns setof uuid
language sql
stable security definer
set search_path = public
as $$
  with me as materialized (select public.dc_current_team_member_id() as id)
  select p.id from public.dc_sm_projects p join me on p.manager_id = me.id
  union select p.id from public.dc_dev_projects p join me on p.manager_id = me.id
  union select p.id from public.dc_other_projects p join me on p.manager_id = me.id
  union select t.project_id from public.dc_sm_project_team_members t join me on t.member_id = me.id where t.ended_at is null
  union select t.project_id from public.dc_dev_project_team_members t join me on t.member_id = me.id where t.ended_at is null
  union select t.project_id from public.dc_other_project_team_members t join me on t.member_id = me.id where t.ended_at is null;
$$;

-- All projects this person manages, works on or created
create or replace function public.dc_my_project_ids()
returns setof uuid
language sql
stable security definer
set search_path = public
as $$
  with me as materialized (select public.dc_current_team_member_id() as id)
  select public.dc_my_work_project_ids()
  union select p.id from public.dc_sm_projects p join me on p.created_by = me.id
  union select p.id from public.dc_dev_projects p join me on p.created_by = me.id
  union select p.id from public.dc_other_projects p join me on p.created_by = me.id;
$$;

-- All production plans this person manages, works on or created
create or replace function public.dc_my_plan_ids()
returns setof uuid
language sql
stable security definer
set search_path = public
as $$
  with me as materialized (select public.dc_current_team_member_id() as id)
  select p.id from public.dc_production_plans p join me on me.id in (p.manager_id, p.shoot_incharge_id, p.created_by)
  union select t.production_plan_id from public.dc_production_plan_team_members t join me on t.member_id = me.id
    where t.ended_at is null;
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

-- Tasks: who may do what

-- Does this person do the task?
create or replace function public.dc_is_task_assignee(p_task_id uuid)
returns boolean
language sql
stable security definer
set search_path = public
as $$
  select exists (select 1 from public.dc_task_assignees
    where task_id = p_task_id and team_member_id = public.dc_current_team_member_id());
$$;

-- Does this person do or follow the task, its parent or a subtask?
create or replace function public.dc_is_linked_to_task(p_task_id uuid, p_parent_id uuid)
returns boolean
language sql
stable security definer
set search_path = public
as $$
  with related as (
    select p_task_id as id
    union select p_parent_id
    union select id from public.dc_tasks where parent_id = p_task_id
  )
  select exists (select 1 from public.dc_task_assignees a join related r on r.id = a.task_id
      where a.team_member_id = public.dc_current_team_member_id())
    or exists (select 1 from public.dc_task_followers f join related r on r.id = f.task_id
      where f.team_member_id = public.dc_current_team_member_id())
    or exists (select 1 from public.dc_tasks p where p.id = p_parent_id
      and public.dc_current_team_member_id() in (p.created_by_team_member_id, p.reviewer_id));
$$;

-- Does this person manage the project of the task?
create or replace function public.dc_manages_task_project(p_sm uuid, p_dev uuid, p_other uuid)
returns boolean
language sql
stable security definer
set search_path = public
as $$
  select exists (select 1 from public.dc_sm_projects where id = p_sm and manager_id = public.dc_current_team_member_id())
    or exists (select 1 from public.dc_dev_projects where id = p_dev and manager_id = public.dc_current_team_member_id())
    or exists (select 1 from public.dc_other_projects where id = p_other and manager_id = public.dc_current_team_member_id());
$$;

-- Does this person work on the project of the task?
create or replace function public.dc_works_on_task_project(p_sm uuid, p_dev uuid, p_other uuid)
returns boolean
language sql
stable security definer
set search_path = public
as $$
  select public.dc_manages_task_project(p_sm, p_dev, p_other)
    or exists (select 1 from public.dc_sm_project_team_members
      where project_id = p_sm and member_id = public.dc_current_team_member_id() and ended_at is null)
    or exists (select 1 from public.dc_dev_project_team_members
      where project_id = p_dev and member_id = public.dc_current_team_member_id() and ended_at is null)
    or exists (select 1 from public.dc_other_project_team_members
      where project_id = p_other and member_id = public.dc_current_team_member_id() and ended_at is null);
$$;

-- The next three are the lists behind the rules to read tasks. A rule asks "is it in the list?", so each list is made once
-- for a query. A function that gets the task would run again for every row.
-- The tasks that the member does or follows, and the parents of these
create or replace function public.dc_my_linked_task_ids()
returns setof uuid
language sql
stable security definer
set search_path = public
as $$
  with me as materialized (select public.dc_current_team_member_id() as id),
  mine as materialized (
    select a.task_id as id from public.dc_task_assignees a join me on a.team_member_id = me.id
    union select f.task_id from public.dc_task_followers f join me on f.team_member_id = me.id
  )
  select id from mine
  union select t.parent_id from public.dc_tasks t join mine on mine.id = t.id where t.parent_id is not null;
$$;

-- The tasks whose subtasks the member may read: those they do, follow, raised or review
create or replace function public.dc_my_parent_task_ids()
returns setof uuid
language sql
stable security definer
set search_path = public
as $$
  with me as materialized (select public.dc_current_team_member_id() as id)
  select a.task_id from public.dc_task_assignees a join me on a.team_member_id = me.id
  union select f.task_id from public.dc_task_followers f join me on f.team_member_id = me.id
  union select t.id from public.dc_tasks t join me on me.id in (t.created_by_team_member_id, t.reviewer_id);
$$;

-- The projects of the signed-in client, of every kind
create or replace function public.dc_client_project_ids()
returns setof uuid
language sql
stable security definer
set search_path = public
as $$
  with me as materialized (select public.dc_current_profile_client_id() as id)
  select p.id from public.dc_sm_projects p join me on p.client_id = me.id
  union select p.id from public.dc_dev_projects p join me on p.client_id = me.id
  union select p.id from public.dc_other_projects p join me on p.client_id = me.id;
$$;

-- May this person see the task?
create or replace function public.dc_can_see_task(p_task_id uuid)
returns boolean
language sql
stable security definer
set search_path = public
as $$
  select exists (select 1 from public.dc_tasks t where t.id = p_task_id
    and t.organisation_id = public.dc_current_organisation_id() and (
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

-- May the signed-in client see the task?
create or replace function public.dc_client_can_access_task(p_task_id uuid)
returns boolean
language sql
stable security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.dc_tasks t
    where t.id = p_task_id
      and t.client_visible
      and (
        exists (select 1 from public.dc_sm_projects p
          where p.id = t.sm_project_id and p.client_id = public.dc_current_profile_client_id())
        or exists (select 1 from public.dc_dev_projects d
          where d.id = t.dev_project_id and d.client_id = public.dc_current_profile_client_id())
        or exists (select 1 from public.dc_other_projects o
          where o.id = t.other_project_id and o.client_id = public.dc_current_profile_client_id())
      )
  );
$$;

-- The files in storage without a row in dc_task_files, such as those of a deleted task. Nobody can open them any more, so
-- the server removes them. A client gets only those they added
create or replace function public.dc_leftover_task_files()
returns setof text
language sql
stable security definer
set search_path = public
as $$
  select o.name from storage.objects o
  where o.bucket_id = 'task-files'
    and starts_with(o.name, public.dc_current_organisation_id() || '/')
    and (public.dc_is_team_profile() or o.owner_id = auth.uid()::text)
    and not exists (select 1 from public.dc_task_files f where o.name = public.dc_current_organisation_id() || '/' || f.id);
$$;

-- Leads: who may do what

-- The leads this person sees when they may read only their own: theirs, and those without an owner
create or replace function public.dc_my_lead_ids()
returns setof uuid
language sql
stable security definer
set search_path = public
as $$
  select id from public.dc_leads
  where organisation_id = (select public.dc_current_organisation_id())
    and (owner_id = (select public.dc_current_team_member_id()) or owner_id is null);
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
      and l.organisation_id = public.dc_current_organisation_id()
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

-- Logins

-- Link a login to the team member or client with the same email. Who belongs to an organisation stays in it: only that
-- organisation can change the link, or end it by deleting the person or changing their email
create or replace function public.dc_link_profile_by_email(lookup_email text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  user_id uuid;
  tm_id uuid;
  cl_id uuid;
  current_organisation_id uuid;
begin
  if lookup_email is null or trim(lookup_email) = '' then
    return;
  end if;

  select id into user_id
  from auth.users
  where lower(trim(email)) = lower(trim(lookup_email));

  if user_id is null then
    return;
  end if;

  insert into public.dc_profiles (id, role, client_id, team_member_id)
  values (user_id, 'user', null, null)
  on conflict (id) do nothing;

  select coalesce(t.organisation_id, c.organisation_id) into current_organisation_id
  from public.dc_profiles p
  left join public.dc_team_members t on t.id = p.team_member_id
  left join public.dc_clients c on c.id = p.client_id
  where p.id = user_id;

  select id into tm_id
  from public.dc_team_members
  where lower(trim(email)) = lower(trim(lookup_email))
    and (current_organisation_id is null or organisation_id = current_organisation_id)
  limit 1;

  if tm_id is not null then
    update public.dc_profiles
    set role = 'team',
        team_member_id = tm_id,
        client_id = null
    where id = user_id;
    return;
  end if;

  select id into cl_id
  from public.dc_clients
  where email is not null
    and lower(trim(email)) = lower(trim(lookup_email))
    and (current_organisation_id is null or organisation_id = current_organisation_id)
  limit 1;

  if cl_id is not null then
    update public.dc_profiles
    set role = 'client',
        client_id = cl_id,
        team_member_id = null
    where id = user_id;
  end if;
end;
$$;

-- A new login gets a profile
create or replace function public.dc_handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.dc_profiles (id, role, client_id, team_member_id)
  values (new.id, 'user', null, null)
  on conflict (id) do nothing;

  perform public.dc_link_profile_by_email(new.email);
  return new;
end;
$$;

-- Link or unlink the login when the email of a team member changes
create or replace function public.dc_handle_team_member_portal_link()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' and lower(trim(new.email)) is distinct from lower(trim(old.email)) then
    update public.dc_profiles p
    set role = 'user',
        team_member_id = null
    from auth.users u
    where u.id = p.id
      and p.team_member_id = new.id
      and lower(trim(u.email)) is distinct from lower(trim(new.email));
  end if;

  perform public.dc_link_profile_by_email(new.email);
  return new;
end;
$$;

-- Link or unlink the login when the email of a client changes
create or replace function public.dc_handle_client_portal_link()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' and lower(trim(new.email)) is distinct from lower(trim(old.email)) then
    update public.dc_profiles p
    set role = 'user',
        client_id = null
    from auth.users u
    where u.id = p.id
      and p.client_id = new.id
      and lower(trim(u.email)) is distinct from lower(trim(new.email));
  end if;

  perform public.dc_link_profile_by_email(new.email);
  return new;
end;
$$;

-- The login of a deleted team member loses its access
create or replace function public.dc_handle_team_member_deleted()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.dc_profiles
  set role = 'user',
      team_member_id = null
  where team_member_id = old.id;

  return old;
end;
$$;

-- The login of a deleted client loses its access
create or replace function public.dc_handle_client_deleted()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.dc_profiles
  set role = 'user',
      client_id = null
  where client_id = old.id;

  return old;
end;
$$;

-- Every organisation keeps an admin. One request at a time, so two admins cannot take each other's role at once
create or replace function public.dc_keep_one_admin()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (select 1 from public.dc_roles where id = old.role_id and is_admin) then
    perform pg_advisory_xact_lock(hashtext('dc_keep_one_admin' || old.organisation_id));
    if not exists (
      select 1
      from public.dc_team_members t
      join public.dc_roles r on r.id = t.role_id
      where r.is_admin and t.organisation_id = old.organisation_id
    ) then
      raise exception 'This is the only admin. Make someone else an admin first.';
    end if;
  end if;
  return null;
end;
$$;

-- Organisations

-- An email opens one portal, so it is in one list of one organisation. One request at a time for each email, so two
-- people cannot add it at the same moment
create or replace function public.dc_check_email_is_free()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text := lower(trim(new.email));
begin
  if v_email is null or (tg_op = 'UPDATE' and v_email = lower(trim(old.email))) then
    return new;
  end if;

  perform pg_advisory_xact_lock(hashtext('dc_check_email_is_free' || v_email));
  if exists (select 1 from public.dc_team_members where lower(trim(email)) = v_email)
    or exists (select 1 from public.dc_clients where lower(trim(email)) = v_email) then
    raise exception 'This email is already in use. Use another one.';
  end if;
  return new;
end;
$$;

-- A new agency: the organisation, what it starts with, and the person who is signed in as its admin
create or replace function public.dc_create_organisation(p_organisation_name text, p_member_name text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_email text;
  v_organisation_id uuid;
begin
  select lower(trim(email)) into v_email
  from auth.users where id = auth.uid() and email_confirmed_at is not null;
  if v_email is null then
    raise exception 'Confirm your email first.';
  end if;
  if coalesce(btrim(p_organisation_name), '') = '' then
    raise exception 'Organisation name is required.';
  end if;
  if coalesce(btrim(p_member_name), '') = '' then
    raise exception 'Your name is required.';
  end if;

  -- The same lock as in dc_check_email_is_free: a double click waits here, and then has an organisation already.
  -- Someone may also have added this email to a list since the person signed in
  perform pg_advisory_xact_lock(hashtext('dc_check_email_is_free' || v_email));
  perform public.dc_link_profile_by_email(v_email);
  if exists (select 1 from public.dc_profiles where id = auth.uid() and role <> 'user') then
    raise exception 'You already belong to an organisation.';
  end if;

  insert into public.dc_organisations (organisation_name) values (btrim(p_organisation_name))
  returning id into v_organisation_id;
  perform public.dc_add_starting_data(v_organisation_id);

  -- A trigger links the login to this team member
  insert into public.dc_team_members (organisation_id, member_name, email, role_id)
  select v_organisation_id, btrim(p_member_name), v_email, id
  from public.dc_roles where organisation_id = v_organisation_id and is_admin;
  return v_organisation_id;
end;
$$;

-- Is the owner of the app signed in? Being admin of an organisation is not enough
create or replace function public.dc_is_app_owner()
returns boolean
language sql
stable security definer
set search_path = public
as $$
  select exists (select 1 from public.dc_profiles where id = auth.uid() and is_app_owner);
$$;

-- Does the owner of the app belong to this organisation?
create or replace function public.dc_has_app_owner(p_organisation_id uuid)
returns boolean
language sql
stable security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.dc_profiles p
    left join public.dc_team_members t on t.id = p.team_member_id
    left join public.dc_clients c on c.id = p.client_id
    where p.is_app_owner and p_organisation_id in (t.organisation_id, c.organisation_id)
  );
$$;

-- The list of all organisations, only for the owner of the app. Everyone else gets no row. It counts the people and
-- clients, and shows nothing else of an organisation
create or replace function public.dc_fetch_organisations()
returns table(id uuid, organisation_name text, email text, created_at timestamptz, is_active boolean, member_count integer, client_count integer)
language sql
stable security definer
set search_path = public
as $$
  select o.id, o.organisation_name, o.email, o.created_at, o.is_active,
    (select count(*)::int from public.dc_team_members t where t.organisation_id = o.id),
    (select count(*)::int from public.dc_clients c where c.organisation_id = o.id)
  from public.dc_organisations o
  where (select public.dc_is_app_owner());
$$;

-- Pause or open an organisation, only as the owner of the app. False for everyone else, and when there is no such one
create or replace function public.dc_set_organisation_active(p_organisation_id uuid, p_is_active boolean)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.dc_is_app_owner() then
    return false;
  end if;
  if not p_is_active and public.dc_has_app_owner(p_organisation_id) then
    raise exception 'You can''t pause your own organisation.';
  end if;

  update public.dc_organisations set is_active = p_is_active where id = p_organisation_id;
  return found;
end;
$$;

-- The id of the own organisation, when the one who asks may delete it: its admin, with its exact name. Else it stops
create or replace function public.dc_organisation_to_delete(p_organisation_name text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid;
  v_name text;
begin
  if not public.dc_is_admin() then
    raise exception 'Only an admin can delete the organisation.';
  end if;

  -- The lock makes everyone wait who is adding something, so no new row stays behind
  select id, organisation_name into v_id, v_name
  from public.dc_organisations where id = public.dc_current_organisation_id() for update;
  if v_id is null then
    raise exception 'Your organisation was not found.';
  end if;
  if p_organisation_name is distinct from v_name then
    raise exception 'The name is not the same. Type the exact name of your organisation.';
  end if;
  -- Until an owner is marked, nobody can say which organisation is theirs. So none can be deleted then
  if public.dc_has_app_owner(v_id) or not exists (select 1 from public.dc_profiles where is_app_owner) then
    raise exception 'This organisation can''t be deleted in the app.';
  end if;
  return v_id;
end;
$$;

-- The first step of deleting the own organisation: the rows of all its files on tasks. Storage only lets go of a file
-- without a row, and only for someone of the organisation. So the server removes the files after this and before the next
create or replace function public.dc_delete_organisation_files(p_organisation_name text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid := public.dc_organisation_to_delete(p_organisation_name);
begin
  delete from public.dc_task_files f using public.dc_tasks t
  where t.id = f.task_id and t.organisation_id = v_id;
end;
$$;

-- Delete the own organisation with everything in it, only as its admin and with its exact name. Its people keep their
-- login. A new table with organisation_id needs a line here, else a test fails
create or replace function public.dc_delete_organisation(p_organisation_name text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_id uuid := public.dc_organisation_to_delete(p_organisation_name);
begin
  -- What names something comes before what it names. Rows without organisation_id go with the row they belong to
  delete from public.dc_shoot_bookings where organisation_id = v_id;
  delete from public.dc_production_plans where organisation_id = v_id;
  delete from public.dc_post_approval_requests where organisation_id = v_id;
  delete from public.dc_posts where organisation_id = v_id;
  delete from public.dc_tasks where organisation_id = v_id;
  delete from public.dc_task_saved_views where organisation_id = v_id;
  delete from public.dc_sm_projects where organisation_id = v_id;
  delete from public.dc_dev_projects where organisation_id = v_id;
  delete from public.dc_other_projects where organisation_id = v_id;
  delete from public.dc_leads where organisation_id = v_id;
  delete from public.dc_assignment_rules where organisation_id = v_id;
  delete from public.dc_crm_picklists where organisation_id = v_id;
  delete from public.dc_crm_settings where organisation_id = v_id;
  delete from public.dc_growth_ad_accounts where organisation_id = v_id;
  delete from public.dc_growth_organic_accounts where organisation_id = v_id;
  delete from public.dc_clients where organisation_id = v_id;
  -- After the leads and clients, because deleting those writes into it
  delete from public.dc_audit_log where organisation_id = v_id;

  -- Without an admin role nobody is the last admin, so dc_keep_one_admin lets everyone go. A trigger takes the access
  -- away from their logins
  update public.dc_roles set is_admin = false where organisation_id = v_id;
  delete from public.dc_team_members where organisation_id = v_id;
  delete from public.dc_roles where organisation_id = v_id;
  -- The Meta and Google keys go with it
  delete from public.dc_organisations where id = v_id;
end;
$$;

-- What a row names (a client, a person, a project) must be of the same organisation as the row. Each trigger gives pairs:
-- a column and the table it points to. A row without organisation_id belongs to what its first column names.
-- The error has the code of an id that does not exist, but its own text
create or replace function public.dc_check_same_organisation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row jsonb := to_jsonb(new);
  v_organisation_id uuid := (v_row ->> 'organisation_id')::uuid;
  v_value jsonb;
  v_rows text;
  v_found uuid[];
begin
  for i in 0 .. tg_nargs - 1 by 2 loop
    -- One id, or a list of them such as attendee_ids
    v_value := v_row -> tg_argv[i];
    if jsonb_typeof(v_value) <> 'array' then
      v_value := jsonb_build_array(v_value);
    end if;

    -- A comment and the content of a plan have no organisation_id, so their task and plan say it
    v_rows := case tg_argv[i + 1]
      when 'dc_task_comments' then
        'dc_task_comments r join dc_tasks o on o.id = r.task_id'
      when 'dc_production_plan_items' then
        'dc_production_plan_items r join dc_production_plans o on o.id = r.production_plan_id'
      else format('%1$I r join %1$I o on o.id = r.id', tg_argv[i + 1])
    end;
    execute 'select array_agg(distinct o.organisation_id) from ' || v_rows
      || ' where r.id in (select value::uuid from jsonb_array_elements_text($1))'
    into v_found using v_value;

    v_organisation_id := coalesce(v_organisation_id, v_found[1]);
    if not v_found <@ array[v_organisation_id] then
      raise exception 'Not found.' using errcode = 'foreign_key_violation';
    end if;
  end loop;
  return null;
end;
$$;

-- Projects, plans and shoots

-- What a share link of a project shows. Only the fields of the page, and nothing while the organisation is paused
create or replace function public.dc_fetch_shared_project(p_token text)
returns json
language sql
stable security definer
set search_path = public
as $$
  select json_build_object(
    'project', json_build_object('id', p.id, 'project_name', p.project_name, 'socials', p.socials,
      'start_date', p.start_date, 'eta_date', p.eta_date, 'created_at', p.created_at),
    'client', json_build_object('id', c.id, 'client_name', c.client_name),
    'manager', json_build_object('id', m.id, 'member_name', m.member_name),
    'posts', coalesce((
      select json_agg(json_build_object('id', po.id, 'post_title', po.post_title, 'socials', po.socials,
        'status', po.status, 'to_be_posted_date', po.to_be_posted_date, 'to_be_posted_time', po.to_be_posted_time,
        'posted_date', po.posted_date, 'posted_time', po.posted_time) order by po.to_be_posted_date desc)
      from public.dc_posts po
      where po.project_id = p.id
    ), '[]'::json),
    'organisation', json_build_object('organisation_name', o.organisation_name, 'email', o.email, 'logo_url', o.logo_url)
  )
  from public.dc_sm_projects p
  join public.dc_organisations o on o.id = p.organisation_id and o.is_active
  left join public.dc_clients c on c.id = p.client_id
  left join public.dc_team_members m on m.id = p.manager_id
  where p.share_token = p_token
  limit 1;
$$;

-- What a share link of a plan shows. Only the fields of the page, and nothing while the organisation is paused
create or replace function public.dc_fetch_shared_production_plan(p_token text)
returns json
language sql
stable security definer
set search_path = public
as $$
  select json_build_object(
    'plan', json_build_object('id', pl.id, 'plan_name', pl.plan_name, 'plan_description', pl.plan_description,
      'shoot_date', pl.shoot_date, 'reels_count', pl.reels_count, 'images_count', pl.images_count,
      'carousels_count', pl.carousels_count),
    'client', json_build_object('id', c.id, 'client_name', c.client_name),
    'manager', json_build_object('id', mgr.id, 'member_name', mgr.member_name),
    'shoot_incharge', json_build_object('id', si.id, 'member_name', si.member_name),
    'items', coalesce((
      select json_agg(json_build_object(
        'id', i.id, 'item_name', i.item_name, 'shoot_date', i.shoot_date,
        'context_description', i.context_description, 'content_pillar', i.content_pillar, 'script', i.script,
        'reference_link', i.reference_link, 'manager_approval', i.manager_approval, 'shoot_incharge_approval', i.shoot_incharge_approval,
        'client_approval', i.client_approval, 'shoot_completed', i.shoot_completed, 'shoot_notes', i.shoot_notes,
        'post_type', i.post_type, 'socials', i.socials, 'moved_to_post_id', i.moved_to_post_id) order by i.sort_order, i.created_at)
      from public.dc_production_plan_items i
      where i.production_plan_id = pl.id
    ), '[]'::json),
    'organisation', json_build_object('organisation_name', o.organisation_name, 'email', o.email, 'logo_url', o.logo_url)
  )
  from public.dc_production_plans pl
  join public.dc_organisations o on o.id = pl.organisation_id and o.is_active
  left join public.dc_clients c on c.id = pl.client_id
  left join public.dc_team_members mgr on mgr.id = pl.manager_id
  left join public.dc_team_members si on si.id = pl.shoot_incharge_id
  where pl.share_token = p_token
  limit 1;
$$;

-- When the shoots of the organisation are booked, without saying for whom
create or replace function public.dc_fetch_shoot_busy_slots(p_from date, p_to date)
returns table(shoot_date date, start_time time, end_time time)
language sql
stable security definer
set search_path = public
as $$
  select b.shoot_date, b.start_time, b.end_time
  from public.dc_shoot_bookings b
  where b.organisation_id = public.dc_current_organisation_id()
    and b.status <> 'cancelled'
    and b.shoot_date between p_from and p_to
  order by b.shoot_date, b.start_time;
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

-- Tasks

-- A task gets the next number of its organisation, and keeps it. A key that was sent never counts
create or replace function public.dc_set_task_key()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' then
    new.key := old.key;
    return new;
  end if;

  update public.dc_organisations
  set last_task_number = last_task_number + 1
  where id = new.organisation_id
  returning task_prefix || '-' || last_task_number into new.key;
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
  if not found or not public.dc_can_see_task(p_task_id) then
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

-- Change many tasks at once, and undo it
create or replace function public.dc_task_bulk(p_task_ids uuid[], p_action text, p_payload jsonb default '{}')
returns jsonb
language plpgsql
set search_path = public
as $$
declare
  v_id uuid;
  v_task public.dc_tasks%rowtype;
  v_old jsonb;
  v_new jsonb;
  v_rows int;
  v_results jsonb := '[]'::jsonb;
  v_person uuid;
  v_kind text := p_payload->>'kind';
begin
  if public.dc_current_team_member_id() is null then
    raise exception 'Only team members can update tasks.';
  end if;
  if p_action not in ('status', 'priority', 'due', 'reviewer', 'project', 'assignee', 'restore') then
    raise exception 'Unknown action.';
  end if;
  if coalesce(cardinality(p_task_ids), 0) = 0 or cardinality(p_task_ids) > 200 then
    raise exception 'Select between 1 and 200 tasks.';
  end if;
  if p_action = 'priority' and coalesce(p_payload->>'priority', '') not in ('low', 'medium', 'high') then
    raise exception 'Pick a priority.';
  end if;
  if p_action = 'project' and (coalesce(v_kind, '') not in ('sm', 'dev', 'other') or p_payload->>'project_id' is null) then
    raise exception 'Pick a project.';
  end if;
  if p_action = 'assignee' and (p_payload->>'team_member_id' is null or coalesce(p_payload->>'mode', '') not in ('replace', 'add')) then
    raise exception 'Pick a person and replace or add.';
  end if;

  foreach v_id in array p_task_ids loop
    begin
      select * into v_task from public.dc_tasks where id = v_id;
      if not found then
        raise exception 'Task not found.';
      end if;
      v_old := null;
      v_new := case when p_action = 'restore' then p_payload->(v_id::text) else p_payload end;
      if v_new is null then
        raise exception 'Nothing to restore.';
      end if;

      if p_action = 'status' then
        perform public.dc_task_transition(
          v_id, p_payload->>'action', p_payload->>'note', nullif(p_payload->>'reviewer_id', '')::uuid, null);
      end if;

      if p_action = 'priority' or (p_action = 'restore' and v_new ? 'priority') then
        v_old := jsonb_build_object('priority', v_task.priority);
        update public.dc_tasks set priority = v_new->>'priority' where id = v_id;
        get diagnostics v_rows = row_count;
        if v_rows = 0 then raise exception 'Not allowed.'; end if;
      end if;

      if p_action = 'due' or (p_action = 'restore' and v_new ? 'due_at') then
        v_old := coalesce(v_old, '{}'::jsonb) || jsonb_build_object('due_at', v_task.due_at, 'due_has_time', v_task.due_has_time);
        if p_action = 'due' and v_task.status in ('done', 'cancelled') then
          raise exception 'This task is closed.';
        end if;
        if p_action = 'due' and v_new ? 'shift_days' then
          if v_task.due_at is null then
            raise exception 'This task has no due date to shift.';
          end if;
          update public.dc_tasks set due_at = due_at + make_interval(days => (v_new->>'shift_days')::int)
          where id = v_id;
        else
          update public.dc_tasks
          set due_at = (v_new->>'due_at')::timestamptz,
              due_has_time = coalesce((v_new->>'due_has_time')::boolean, false)
          where id = v_id;
        end if;
        get diagnostics v_rows = row_count;
        if v_rows = 0 then raise exception 'Not allowed.'; end if;
      end if;

      if p_action = 'reviewer' or (p_action = 'restore' and v_new ? 'reviewer_id') then
        v_old := coalesce(v_old, '{}'::jsonb) || jsonb_build_object('reviewer_id', v_task.reviewer_id);
        update public.dc_tasks set reviewer_id = nullif(v_new->>'reviewer_id', '')::uuid where id = v_id;
        get diagnostics v_rows = row_count;
        if v_rows = 0 then raise exception 'Not allowed.'; end if;
      end if;

      if p_action = 'project' or (p_action = 'restore' and v_new ? 'sm_project_id') then
        if v_task.parent_id is not null then
          raise exception 'Subtasks have no project of their own.';
        end if;
        v_old := coalesce(v_old, '{}'::jsonb) || jsonb_build_object(
          'sm_project_id', v_task.sm_project_id, 'dev_project_id', v_task.dev_project_id,
          'other_project_id', v_task.other_project_id);
        if p_action = 'project' then
          v_new := jsonb_build_object(
            'sm_project_id', case when v_kind = 'sm' then p_payload->>'project_id' end,
            'dev_project_id', case when v_kind = 'dev' then p_payload->>'project_id' end,
            'other_project_id', case when v_kind = 'other' then p_payload->>'project_id' end);
        end if;
        update public.dc_tasks
        set sm_project_id = (v_new->>'sm_project_id')::uuid,
            dev_project_id = (v_new->>'dev_project_id')::uuid,
            other_project_id = (v_new->>'other_project_id')::uuid
        where id = v_id;
        get diagnostics v_rows = row_count;
        if v_rows = 0 then raise exception 'Not allowed.'; end if;
      end if;

      if p_action = 'assignee' or (p_action = 'restore' and v_new ? 'team_member_ids') then
        if not public.dc_can_manage_task_people(v_id) then
          raise exception 'Not allowed.';
        end if;
        v_old := coalesce(v_old, '{}'::jsonb) || jsonb_build_object('team_member_ids', (
          select coalesce(jsonb_agg(team_member_id), '[]'::jsonb) from public.dc_task_assignees
          where task_id = v_id));
        -- Who stays on the task is not taken off, so nobody hears again that they got it
        if p_action = 'restore' or p_payload->>'mode' = 'replace' then
          delete from public.dc_task_assignees
          where task_id = v_id
            and not case when p_action = 'restore' then v_new->'team_member_ids'
                         else jsonb_build_array(p_payload->>'team_member_id') end ? team_member_id::text;
        end if;
        for v_person in
          select value::uuid from jsonb_array_elements_text(
            case when p_action = 'restore' then v_new->'team_member_ids'
                 else jsonb_build_array(p_payload->>'team_member_id') end)
        loop
          insert into public.dc_task_assignees (task_id, team_member_id)
          select v_id, v_person
          where not exists (
            select 1 from public.dc_task_assignees where task_id = v_id and team_member_id = v_person);
          delete from public.dc_task_followers where task_id = v_id and team_member_id = v_person;
        end loop;
      end if;

      v_results := v_results || jsonb_build_object(
        'task_id', v_id, 'ok', true, 'error', null, 'previous', case when p_action = 'restore' then null else v_old end);
    exception when others then
      v_results := v_results || jsonb_build_object('task_id', v_id, 'ok', false, 'error', sqlerrm, 'previous', null);
    end;
  end loop;

  return v_results;
end;
$$;

-- Let a task wait for another one. A loop is refused
create or replace function public.dc_task_add_dependency(p_task_id uuid, p_depends_on_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_path uuid[];
  v_loop text;
begin
  if p_task_id = p_depends_on_id then
    raise exception 'A task cannot block itself.';
  end if;
  if not public.dc_can_edit_task_checklist(p_task_id) then
    raise exception 'You cannot change this task.';
  end if;
  if not public.dc_can_see_task(p_depends_on_id) then
    raise exception 'Task not found.';
  end if;
  if exists (select 1 from public.dc_task_dependencies where task_id = p_task_id and depends_on_id = p_depends_on_id) then
    raise exception 'That dependency already exists.';
  end if;

  -- Walk what p_depends_on_id is itself blocked by. Reaching p_task_id means a loop.
  with recursive walk(node, path) as (
    select p_depends_on_id, array[p_task_id, p_depends_on_id]
    union all
    select d.depends_on_id, w.path || d.depends_on_id
    from walk w
    join public.dc_task_dependencies d on d.task_id = w.node
    where w.node <> p_task_id and not d.depends_on_id = any (w.path[2:]) and cardinality(w.path) < 50
  )
  select path into v_path from walk where node = p_task_id limit 1;

  if v_path is not null then
    select string_agg(t.key, ' -> ' order by u.ord) into v_loop
    from unnest(v_path) with ordinality as u(id, ord)
    join public.dc_tasks t on t.id = u.id;
    raise exception 'Would create a loop: %', v_loop;
  end if;

  insert into public.dc_task_dependencies (task_id, depends_on_id, created_by)
  values (p_task_id, p_depends_on_id, public.dc_current_team_member_id());
end;
$$;

-- How many comments this person has not read
create or replace function public.dc_task_unread_counts(p_task_ids uuid[])
returns table(task_id uuid, unread bigint)
language sql
stable
set search_path = public
as $$
  select c.task_id, count(*)
  from public.dc_task_comments c
  left join public.dc_task_comment_reads r
    on r.task_id = c.task_id and r.team_member_id = public.dc_current_team_member_id()
  where c.task_id = any (p_task_ids)
    and c.deleted_at is null
    and c.author_team_member_id is distinct from public.dc_current_team_member_id()
    and (r.last_read_at is null or c.created_at > r.last_read_at)
  group by c.task_id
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

-- A new subtask gets the project of its parent
create or replace function public.dc_inherit_task_project()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  select p.sm_project_id, p.dev_project_id, p.other_project_id, p.client_visible
  into new.sm_project_id, new.dev_project_id, new.other_project_id, new.client_visible
  from public.dc_tasks p
  where p.id = new.parent_id;

  return new;
end;
$$;

-- Subtasks move with their parent
create or replace function public.dc_move_child_tasks()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.dc_tasks
  set sm_project_id = new.sm_project_id,
      dev_project_id = new.dev_project_id,
      other_project_id = new.other_project_id,
      client_visible = new.client_visible
  where parent_id = new.id;

  return new;
end;
$$;

-- Remember when a task was done
create or replace function public.dc_set_task_completed_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.status <> 'done' then
    new.completed_at := null;
  elsif new.completed_at is null then
    new.completed_at := now();
  end if;

  return new;
end;
$$;

-- Write changes into the history of the task
create or replace function public.dc_log_task_field_changes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.dc_current_team_member_id();
begin
  -- Skip changes made by migrations and scheduled jobs.
  if v_actor is null then
    return new;
  end if;

  insert into public.dc_task_activity (task_id, actor_id, action, field, old_value, new_value)
  select new.id, v_actor, 'updated', change.field, change.old_value, change.new_value
  from (values
    ('title', old.title, new.title),
    ('priority', old.priority, new.priority),
    ('due_at', old.due_at::text, new.due_at::text),
    ('reviewer_id', old.reviewer_id::text, new.reviewer_id::text)
  ) as change (field, old_value, new_value)
  where change.old_value is distinct from change.new_value;

  return new;
end;
$$;

-- Leads

-- Write one line into the history of an organisation
create or replace function public.dc_crm_audit(p_organisation_id uuid, p_entity_type text, p_entity_id uuid, p_field text, p_old text, p_new text)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.dc_audit_log (organisation_id, entity_type, entity_id, field, old_value, new_value, actor_id)
  values (p_organisation_id, p_entity_type, p_entity_id, p_field, p_old, p_new, public.dc_current_team_member_id());
$$;

-- The last digits of a phone number, to compare numbers
create or replace function public.dc_crm_phone_digits(p_phone text)
returns text
language sql
immutable
set search_path = public
as $$
  select right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 10);
$$;

-- Date and time of a follow-up as one moment in India
create or replace function public.dc_crm_follow_up_due_at(p_date date, p_time text)
returns timestamptz
language sql
stable
set search_path = public
as $$
  select case
    when coalesce(p_time, '') ~* '^\s*\d{1,2}:\d{2}\s*(AM|PM)\s*$'
      then (to_timestamp(p_date::text || ' ' || upper(trim(p_time)), 'YYYY-MM-DD HH12:MI AM')::timestamp)
        at time zone 'Asia/Kolkata'
    else (p_date + time '23:59') at time zone 'Asia/Kolkata'
  end;
$$;

-- When a meeting starts, as one moment in India. The server sorts the Meetings page by it, like by a column
create or replace function public.dc_meeting_starts_at(p_meeting public.dc_lead_meetings)
returns timestamptz
language sql
stable
set search_path = public
as $$
  select public.dc_crm_follow_up_due_at(p_meeting.from_date, p_meeting.from_time);
$$;

-- Who gets a lead when no rule fits. Who is signed in can ask it only about their own organisation
create or replace function public.dc_crm_fallback_owner(p_organisation_id uuid)
returns uuid
language sql
stable security definer
set search_path = public
as $$
  select coalesce(
    (select fallback_owner_id from public.dc_crm_settings where organisation_id = p_organisation_id),
    (select t.id from public.dc_team_members t join public.dc_roles r on r.id = t.role_id and r.is_admin
      where t.organisation_id = p_organisation_id
      order by t.created_at limit 1)
  )
  where auth.uid() is null or p_organisation_id = public.dc_current_organisation_id();
$$;

-- Who gets a new lead, by the assignment rules. Who is signed in can ask it only about their own organisation
create or replace function public.dc_crm_pick_owner(p_organisation_id uuid, p_source text, p_campaign text, p_city text, p_services text[])
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.dc_assignment_rules%rowtype;
  v_eligible uuid[];
  v_pick uuid;
begin
  if auth.uid() is not null and p_organisation_id is distinct from public.dc_current_organisation_id() then
    return null;
  end if;

  for r in
    select * from public.dc_assignment_rules
    where organisation_id = p_organisation_id and active
    order by sort_order, created_at
  loop
    continue when jsonb_array_length(coalesce(r.conditions -> 'sources', '[]')) > 0
      and not (r.conditions -> 'sources') ? coalesce(p_source, '');
    continue when coalesce(r.conditions ->> 'campaign', '') <> ''
      and coalesce(p_campaign, '') not ilike '%' || (r.conditions ->> 'campaign') || '%';
    continue when jsonb_array_length(coalesce(r.conditions -> 'cities', '[]')) > 0
      and not exists (
        select 1 from jsonb_array_elements_text(r.conditions -> 'cities') c
        where lower(c) = lower(coalesce(p_city, ''))
      );
    continue when jsonb_array_length(coalesce(r.conditions -> 'services', '[]')) > 0
      and not exists (
        select 1 from jsonb_array_elements_text(r.conditions -> 'services') s
        where s = any(coalesce(p_services, '{}'))
      );

    if r.strategy = 'fixed' then
      return r.member_ids[1];
    end if;

    select array_agg(m order by ord) into v_eligible
    from unnest(r.member_ids) with ordinality as u(m, ord)
    join public.dc_team_members t on t.id = u.m and not t.on_leave;

    continue when coalesce(array_length(v_eligible, 1), 0) = 0;

    -- Lock the rule so two inserts never take the same turn.
    perform 1 from public.dc_assignment_rules where id = r.id for update;
    select rr_pointer into r.rr_pointer from public.dc_assignment_rules where id = r.id;
    v_pick := v_eligible[(r.rr_pointer % array_length(v_eligible, 1)) + 1];
    update public.dc_assignment_rules set rr_pointer = rr_pointer + 1 where id = r.id;
    return v_pick;
  end loop;

  return null;
end;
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
  where l.organisation_id = public.dc_current_organisation_id()
    and public.dc_permission('leads', 'read') is not null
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
  where c.organisation_id = public.dc_current_organisation_id()
    and public.dc_permission('leads', 'read') is not null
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
  -- Someone may have a star on both, so their stars are copied
  insert into public.dc_lead_stars (lead_id, team_member_id)
  select p_survivor_id, team_member_id from public.dc_lead_stars where lead_id = p_other_id
  on conflict do nothing;

  update public.dc_leads set deleted_at = now(), deleted_by = public.dc_current_team_member_id()
  where id = p_other_id;

  perform public.dc_crm_audit(public.dc_current_organisation_id(), 'lead', p_survivor_id, 'merged', p_other_id::text, p_survivor_id::text);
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
    where id = p_existing_client_id and organisation_id = v_lead.organisation_id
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
  perform public.dc_crm_audit(v_lead.organisation_id, 'lead', p_lead_id, 'converted', null, v_client_id::text);
  return v_client_id;
end;
$$;

-- A form of the website of Digi Carotene becomes a lead there. The website calls this name, so it has no dc_
create or replace function public.submit_website_lead(p_form text, p_name text, p_email text default null, p_phone text default null, p_company text default null, p_website text default null, p_city text default null, p_campaign text default null, p_page_url text default null, p_details jsonb default '{}', p_honeypot text default null)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_organisation_id uuid;
  v_name text := trim(coalesce(p_name, ''));
  v_email text := nullif(lower(trim(coalesce(p_email, ''))), '');
  v_phone text := nullif(trim(coalesce(p_phone, '')), '');
  v_digits text;
  v_e164 text;
  v_lead_id uuid;
  v_note text := '';
  v_key text;
  v_value text;
  v_page_url text := nullif(left(trim(coalesce(p_page_url, '')), 500), '');
begin
  -- Who fills in the form is a visitor. A login in the same browser may be of another organisation, so it does not count
  perform set_config('request.jwt.claims', '', true), set_config('request.jwt.claim.sub', '', true);

  if p_form is null or p_form not in (
    'website_contact_page', 'website_contact_popup', 'website_enquiry_popup',
    'website_growth_audit_page', 'website_growth_audit_popup',
    'website_quote_form', 'website_quote_popup'
  ) then
    raise exception 'invalid_form' using errcode = '22023';
  end if;

  -- Honeypot: bots fill the hidden field. Pretend success, save nothing.
  if coalesce(trim(p_honeypot), '') <> '' then
    return 'ok';
  end if;

  if char_length(v_name) < 2 or char_length(v_name) > 120 then
    raise exception 'invalid_name' using errcode = '22023';
  end if;

  if v_email is not null
    and (char_length(v_email) > 254 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then
    raise exception 'invalid_email' using errcode = '22023';
  end if;

  if v_phone is not null then
    v_digits := regexp_replace(v_phone, '\D', '', 'g');
    if char_length(v_phone) > 32 or char_length(v_digits) not between 7 and 15 then
      raise exception 'invalid_phone' using errcode = '22023';
    end if;
    -- Bare 10-digit number = Indian mobile; anything else already carries its country code.
    v_e164 := case when char_length(v_digits) = 10 then '+91' || v_digits else '+' || v_digits end;
  end if;

  if v_email is null and v_phone is null then
    raise exception 'contact_required' using errcode = '22023';
  end if;

  if v_page_url is not null and v_page_url !~* '^https?://' then
    raise exception 'invalid_page_url' using errcode = '22023';
  end if;

  if p_details is not null and jsonb_typeof(p_details) <> 'object' then
    raise exception 'invalid_details' using errcode = '22023';
  end if;

  select id into v_organisation_id from public.dc_organisations where task_prefix = 'DC';
  if v_organisation_id is null then
    raise exception 'not_available' using errcode = '22023';
  end if;

  -- Same person again within 10 minutes (double click, resend): keep the first lead.
  if exists (
    select 1 from public.dc_leads
    where organisation_id = v_organisation_id
      and source_detail is not null
      and created_at > now() - interval '10 minutes'
      and ((v_email is not null and lower(email) = v_email)
        or (v_e164 is not null and phone_e164 = v_e164))
  ) then
    return 'ok';
  end if;

  if (
    select count(*) from public.dc_leads
    where organisation_id = v_organisation_id
      and source_detail is not null
      and created_at > now() - interval '10 minutes'
  ) >= 20 then
    raise exception 'rate_limited' using errcode = '54000';
  end if;

  insert into public.dc_leads (
    organisation_id, name, email, phone, phone_e164, company, website, city,
    source, source_detail, source_url, campaign
  )
  values (
    v_organisation_id,
    v_name,
    v_email,
    v_phone,
    v_e164,
    nullif(left(trim(coalesce(p_company, '')), 200), ''),
    nullif(left(trim(coalesce(p_website, '')), 300), ''),
    nullif(left(trim(coalesce(p_city, '')), 120), ''),
    'website_form',
    p_form,
    v_page_url,
    nullif(left(trim(coalesce(p_campaign, '')), 200), '')
  )
  returning id into v_lead_id;

  -- Other answers (service, budget, message, page, UTMs…) as one note: max 40 fields.
  for v_key, v_value in
    select left(regexp_replace(key, '[^A-Za-z0-9_]', '', 'g'), 40),
           left(trim(case when jsonb_typeof(value) = 'string' then value #>> '{}' else value::text end), 2000)
    from jsonb_each(coalesce(p_details, '{}'::jsonb))
    limit 40
  loop
    continue when v_key = '' or coalesce(v_value, '') = '';
    v_note := v_note || v_key || ': ' || v_value || E'\n';
  end loop;

  if v_note <> '' then
    insert into public.dc_lead_notes (lead_id, body)
    values (v_lead_id, left('Website form answers' || E'\n' || v_note, 10000));
  end if;

  return 'ok';
end;
$$;

-- The public form of an organisation. Answers what the page shows, and with p_answers it also saves them as a lead.
-- Null for a link that is unknown or switched off and while the organisation is paused, so all three look the same.
-- Only guests may call it
create or replace function public.dc_intake_form(p_token text, p_answers jsonb default null)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_organisation public.dc_organisations%rowtype;
  v_shown json;
  v_name text := trim(coalesce(p_answers ->> 'name', ''));
  v_email text := nullif(lower(trim(p_answers ->> 'email')), '');
  v_phone text := nullif(trim(p_answers ->> 'phone'), '');
  v_company text := nullif(trim(p_answers ->> 'company'), '');
  v_message text := nullif(trim(p_answers ->> 'message'), '');
  v_digits text := regexp_replace(v_phone, '\D', '', 'g');
  v_e164 text;
  v_lead_id uuid;
begin
  select o.* into v_organisation
  from public.dc_crm_settings s
  join public.dc_organisations o on o.id = s.organisation_id and o.is_active
  where s.form_token = p_token and s.is_form_on;
  if not found then
    return null;
  end if;
  v_shown := json_build_object('organisation_name', v_organisation.organisation_name,
    'email', v_organisation.email, 'logo_url', v_organisation.logo_url);

  -- Bots fill in "topic", which people do not see. They get the same answer, and nothing is saved
  if p_answers is null or trim(coalesce(p_answers ->> 'topic', '')) <> '' then
    return v_shown;
  end if;

  if char_length(v_name) not between 1 and 120 then
    raise exception 'Enter your name, in at most 120 characters.';
  end if;
  if v_phone is null and v_email is null then
    raise exception 'Add a phone number or an email.';
  end if;
  if char_length(v_phone) > 32 or char_length(v_digits) not between 7 and 15 then
    raise exception 'Enter a valid phone number.';
  end if;
  if char_length(v_email) > 254 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception 'Enter a valid email address.';
  end if;
  if char_length(v_company) > 200 then
    raise exception 'Write the company in at most 200 characters.';
  end if;
  if char_length(v_message) > 2000 then
    raise exception 'Write the message in at most 2000 characters.';
  end if;
  -- 10 digits are an Indian number, any other has its country code
  v_e164 := case when char_length(v_digits) = 10 then '+91' || v_digits else '+' || v_digits end;

  -- At most 20 leads in 10 minutes. This comes before the next check, so it never tells who wrote before
  if (
    select count(*) from public.dc_leads
    where organisation_id = v_organisation.id and source = 'website_form' and source_detail is null and created_by is null
      and created_at > now() - interval '10 minutes'
  ) >= 20 then
    raise exception 'Too many tries. Wait a few minutes and try again.';
  end if;

  -- The same person again within 10 minutes, such as a second click: keep the first lead
  if exists (
    select 1 from public.dc_leads
    where organisation_id = v_organisation.id and source = 'website_form' and source_detail is null and created_by is null
      and created_at > now() - interval '10 minutes'
      and (lower(email) = v_email or phone_e164 = v_e164)
  ) then
    return v_shown;
  end if;

  -- Without an owner, so the assignment rules pick one
  insert into public.dc_leads (organisation_id, name, email, phone, phone_e164, company, source)
  values (v_organisation.id, v_name, v_email, v_phone, v_e164, v_company, 'website_form')
  returning id into v_lead_id;
  if v_message is not null then
    insert into public.dc_lead_notes (lead_id, body) values (v_lead_id, 'Message from the form' || E'\n' || v_message);
  end if;
  return v_shown;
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
        public.dc_crm_pick_owner(new.organisation_id, new.source, new.campaign, new.city, new.service_interest),
        public.dc_crm_fallback_owner(new.organisation_id),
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

-- History and stage history of a lead
create or replace function public.dc_leads_after_write()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.dc_current_team_member_id();
begin
  if tg_op = 'DELETE' then
    perform public.dc_crm_audit(old.organisation_id, 'lead', old.id, 'purged', old.name, null);
    return old;
  end if;

  if tg_op = 'INSERT' or new.stage is distinct from old.stage then
    insert into public.dc_lead_stage_history (lead_id, from_stage, to_stage, changed_by)
    values (new.id, case when tg_op = 'UPDATE' then old.stage end, new.stage, v_actor);
  end if;

  if tg_op = 'INSERT' then
    perform public.dc_crm_audit(new.organisation_id, 'lead', new.id, 'created', null, new.name);
  else
    if new.stage is distinct from old.stage then
      perform public.dc_crm_audit(new.organisation_id, 'lead', new.id, 'stage', old.stage, new.stage);
    end if;
    if new.owner_id is distinct from old.owner_id then
      perform public.dc_crm_audit(new.organisation_id, 'lead', new.id, 'owner', old.owner_id::text, new.owner_id::text);
    end if;
    if new.source is distinct from old.source then
      perform public.dc_crm_audit(new.organisation_id, 'lead', new.id, 'source', old.source, new.source);
    end if;
    if new.expected_value_monthly is distinct from old.expected_value_monthly then
      perform public.dc_crm_audit(new.organisation_id, 'lead', new.id, 'expected_value_monthly',
        old.expected_value_monthly::text, new.expected_value_monthly::text);
    end if;
    if new.deal_type is distinct from old.deal_type then
      perform public.dc_crm_audit(new.organisation_id, 'lead', new.id, 'deal_type', old.deal_type, new.deal_type);
    end if;
    if new.website is distinct from old.website then
      perform public.dc_crm_audit(new.organisation_id, 'lead', new.id, 'website', old.website, new.website);
    end if;
    if new.phone is distinct from old.phone then
      perform public.dc_crm_audit(new.organisation_id, 'lead', new.id, 'phone', old.phone, new.phone);
    end if;
    if new.email is distinct from old.email then
      perform public.dc_crm_audit(new.organisation_id, 'lead', new.id, 'email', old.email, new.email);
    end if;
    if new.deleted_at is distinct from old.deleted_at then
      perform public.dc_crm_audit(new.organisation_id, 'lead', new.id,
        case when new.deleted_at is null then 'restored' else 'deleted' end, null, new.name);
    end if;
  end if;

  return new;
end;
$$;

-- Owner and finish time of a note, to-do, meeting or call
create or replace function public.dc_lead_activity_before_write()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_actor uuid := public.dc_current_team_member_id();
begin
  if tg_table_name = 'dc_lead_notes' then
    if tg_op = 'INSERT' then
      new.author_id := coalesce(new.author_id, v_actor);
    end if;
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.created_by := coalesce(new.created_by, v_actor);
  end if;

  if new.owner_id is null then
    select owner_id into new.owner_id from public.dc_leads where id = new.lead_id;
  end if;
  if new.status = 'completed' then
    new.completed_at := coalesce(new.completed_at, now());
  else
    new.completed_at := null;
  end if;
  return new;
end;
$$;

-- A new activity counts as contact with the lead
create or replace function public.dc_lead_activity_after_write()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_contact boolean := false;
begin
  if tg_table_name in ('dc_lead_calls', 'dc_lead_meetings') then
    if new.status = 'completed' then
      if tg_op = 'INSERT' then
        v_contact := true;
      else
        v_contact := old.status is distinct from 'completed';
      end if;
    end if;
  end if;

  update public.dc_leads
  set
    last_activity_at = now(),
    first_contacted_at = case when v_contact then coalesce(first_contacted_at, now()) else first_contacted_at end
  where id = new.lead_id;
  return null;
end;
$$;

-- Due time and finish time of a follow-up
create or replace function public.dc_lead_follow_ups_before_write()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.due_at := public.dc_crm_follow_up_due_at(new.follow_up_date, new.follow_up_time);
  if new.owner_id is null then
    select owner_id into new.owner_id from public.dc_leads where id = new.lead_id;
  end if;
  if new.status = 'pending' then
    new.completed_at := null;
  elsif new.completed_at is null then
    new.completed_at := now();
  end if;
  return new;
end;
$$;

-- The lead knows its next follow-up
create or replace function public.dc_lead_follow_ups_sync_lead()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lead_id uuid := case when tg_op = 'DELETE' then old.lead_id else new.lead_id end;
begin
  update public.dc_leads l
  set next_follow_up_at = (
    select min(f.due_at) from public.dc_lead_follow_ups f
    where f.lead_id = v_lead_id and f.status = 'pending'
  )
  where l.id = v_lead_id;

  if tg_op <> 'DELETE' then
    update public.dc_leads set last_activity_at = now() where id = v_lead_id;
  end if;
  return null;
end;
$$;

-- History of a client
create or replace function public.dc_clients_audit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    perform public.dc_crm_audit(new.organisation_id, 'client', new.id, 'created', null, new.client_name);
  elsif tg_op = 'DELETE' then
    perform public.dc_crm_audit(old.organisation_id, 'client', old.id, 'deleted', old.client_name, null);
    return old;
  else
    if new.account_owner_id is distinct from old.account_owner_id then
      perform public.dc_crm_audit(new.organisation_id, 'client', new.id, 'owner', old.account_owner_id::text, new.account_owner_id::text);
    end if;
    if new.lifecycle is distinct from old.lifecycle then
      perform public.dc_crm_audit(new.organisation_id, 'client', new.id, 'lifecycle', old.lifecycle, new.lifecycle);
    end if;
    if new.retainer_monthly is distinct from old.retainer_monthly then
      perform public.dc_crm_audit(new.organisation_id, 'client', new.id, 'retainer_monthly',
        old.retainer_monthly::text, new.retainer_monthly::text);
    end if;
    if new.mobile_number is distinct from old.mobile_number then
      perform public.dc_crm_audit(new.organisation_id, 'client', new.id, 'phone', old.mobile_number, new.mobile_number);
    end if;
    if new.email is distinct from old.email then
      perform public.dc_crm_audit(new.organisation_id, 'client', new.id, 'email', old.email, new.email);
    end if;
  end if;
  return new;
end;
$$;

-- Notifications

-- Each of these writes rows only for the people involved, and never for the person who did it. Who may not open the
-- task, lead, plan or shoot does not see the row (file 3). A notification that fails is logged and never stops what
-- people save

-- A comment: the people named in it, and the author of the comment it answers. A change tells only people who were
-- added. A deleted comment takes its notifications with it.
-- The client hears about each comment of the team on a visible task. The page of a subtask shows a client no comments
create or replace function public.dc_notify_comment()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.deleted_at is not null then
    delete from public.dc_notifications where comment_id = new.id;
    return null;
  end if;

  insert into public.dc_notifications (recipient_id, type, actor_team_member_id, actor_client_id, task_id, comment_id)
  select m.id, 'mention', new.author_team_member_id, new.author_client_id, new.task_id, new.id
  from public.dc_team_members m
  join public.dc_tasks t on t.id = new.task_id and t.organisation_id = m.organisation_id
  where m.id = any (new.mentioned_team_member_ids)
    and (tg_op = 'INSERT' or not m.id = any (old.mentioned_team_member_ids))
    and m.id is distinct from new.author_team_member_id
    and m.id is distinct from public.dc_current_team_member_id()
  on conflict do nothing;

  -- Who is already told that they are mentioned gets no second row: the table allows one for each comment and person
  if tg_op = 'INSERT' then
    insert into public.dc_notifications (recipient_id, type, actor_team_member_id, actor_client_id, task_id, comment_id)
    select p.author_team_member_id, 'reply', new.author_team_member_id, new.author_client_id, new.task_id, new.id
    from public.dc_task_comments p
    where p.id = new.parent_comment_id
      and p.author_team_member_id is not null
      and p.author_team_member_id is distinct from new.author_team_member_id
    on conflict do nothing;

    insert into public.dc_notifications (recipient_client_id, type, actor_team_member_id, task_id, comment_id)
    select coalesce(s.client_id, d.client_id, o.client_id), 'comment', new.author_team_member_id, new.task_id, new.id
    from public.dc_tasks t
    left join public.dc_sm_projects s on s.id = t.sm_project_id
    left join public.dc_dev_projects d on d.id = t.dev_project_id
    left join public.dc_other_projects o on o.id = t.other_project_id
    where t.id = new.task_id and t.client_visible and t.parent_id is null and new.author_team_member_id is not null;
  end if;
  return null;
exception when others then
  raise warning 'A notification about a comment failed: %', sqlerrm;
  return null;
end;
$$;

-- A new person on an open task
create or replace function public.dc_notify_assignee()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.dc_current_team_member_id();
begin
  if v_actor is null or new.team_member_id = v_actor then
    return null;
  end if;

  insert into public.dc_notifications (recipient_id, type, actor_team_member_id, task_id)
  select new.team_member_id, 'task_assigned', v_actor, t.id
  from public.dc_tasks t
  where t.id = new.task_id and t.status not in ('done', 'cancelled')
  on conflict do nothing;
  return null;
exception when others then
  raise warning 'A notification about a new assignee failed: %', sqlerrm;
  return null;
end;
$$;

-- A task that goes to review, is blocked, or was the last one that others waited for
create or replace function public.dc_notify_task_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.dc_current_team_member_id();
begin
  if v_actor is null then
    return null;
  end if;

  -- The reviewer, also a new one while the task is in review
  if new.status = 'in_review'
    and (old.status, old.reviewer_id) is distinct from (new.status, new.reviewer_id)
    and new.reviewer_id is distinct from v_actor then
    insert into public.dc_notifications (recipient_id, type, actor_team_member_id, task_id)
    select new.reviewer_id, 'review_requested', v_actor, new.id
    where new.reviewer_id is not null
    on conflict do nothing;
  end if;

  -- Those who can help: who raised the task, its reviewer and the manager of its project
  if new.status = 'blocked' and old.status <> 'blocked' then
    insert into public.dc_notifications (recipient_id, type, actor_team_member_id, task_id, text)
    select helper.id, 'task_blocked', v_actor, new.id, new.blocked_reason
    from (
      select new.created_by_team_member_id as id
      union select new.reviewer_id
      union select manager_id from public.dc_sm_projects where id = new.sm_project_id
      union select manager_id from public.dc_dev_projects where id = new.dev_project_id
      union select manager_id from public.dc_other_projects where id = new.other_project_id
    ) helper
    where helper.id is not null and helper.id <> v_actor
    on conflict do nothing;
  end if;

  -- The people of each open task that waited only for this one
  if new.status in ('done', 'cancelled') and old.status not in ('done', 'cancelled') then
    insert into public.dc_notifications (recipient_id, type, task_id)
    select a.team_member_id, 'task_unblocked', t.id
    from public.dc_task_dependencies d
    join public.dc_tasks t on t.id = d.task_id and t.status not in ('done', 'cancelled')
    join public.dc_task_assignees a on a.task_id = t.id and a.team_member_id <> v_actor
    where d.depends_on_id = new.id
      and not exists (
        select 1
        from public.dc_task_dependencies other
        join public.dc_tasks blocker on blocker.id = other.depends_on_id
        where other.task_id = t.id and blocker.status not in ('done', 'cancelled')
      )
    on conflict do nothing;
  end if;
  return null;
exception when others then
  raise warning 'A notification about a task failed: %', sqlerrm;
  return null;
end;
$$;

-- A reviewer asks for changes. The reason is only in the history of the task, so this reads it there
create or replace function public.dc_notify_changes_requested()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.dc_notifications (recipient_id, type, actor_team_member_id, task_id, text)
  select a.team_member_id, 'changes_requested', new.actor_id, new.task_id, new.new_value
  from public.dc_task_assignees a
  where a.task_id = new.task_id and a.team_member_id is distinct from new.actor_id
  on conflict do nothing;
  return null;
exception when others then
  raise warning 'A notification about asked changes failed: %', sqlerrm;
  return null;
end;
$$;

-- Leads with a new owner. Many leads from the same person are one row that counts them. A long import comes in
-- several requests, so leads of the next minutes join the row as long as it is not read
create or replace function public.dc_notify_lead_owners()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.dc_current_team_member_id();
  v_lead_ids uuid[];
  v_given record;
begin
  if tg_op = 'INSERT' then
    select array_agg(id) into v_lead_ids from new_rows;
  else
    select array_agg(n.id) into v_lead_ids
    from new_rows n
    join old_rows o on o.id = n.id
    where n.owner_id is distinct from o.owner_id;
  end if;

  for v_given in
    select owner_id, count(*)::int as leads, min(id::text)::uuid as first_id
    from new_rows
    where id = any (v_lead_ids) and owner_id is distinct from v_actor and owner_id is not null and deleted_at is null
    group by owner_id
  loop
    -- One at a time, so two requests at the same moment do not both start a row
    perform pg_advisory_xact_lock(hashtext('dc_notify_lead_owners'));

    update public.dc_notifications n
    set count = n.count + v_given.leads, lead_id = null, created_at = now()
    where n.id = (
      select id from public.dc_notifications
      where recipient_id = v_given.owner_id
        and type = 'lead_assigned'
        and actor_team_member_id is not distinct from v_actor
        and read_at is null
        and created_at > now() - interval '10 minutes'
      order by created_at desc
      limit 1
    );
    if not found then
      insert into public.dc_notifications (recipient_id, type, actor_team_member_id, lead_id, count)
      values (v_given.owner_id, 'lead_assigned', v_actor, case when v_given.leads = 1 then v_given.first_id end, v_given.leads);
    end if;
  end loop;
  return null;
exception when others then
  raise warning 'A notification about leads failed: %', sqlerrm;
  return null;
end;
$$;

-- Tasks that are due today, for the people who do them. Runs each morning (see the end of this file)
create or replace function public.dc_notify_due_tasks()
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.dc_notifications (recipient_id, type, task_id)
  select a.team_member_id, 'task_due', t.id
  from public.dc_tasks t
  join public.dc_organisations o on o.id = t.organisation_id and o.is_active
  join public.dc_task_assignees a on a.task_id = t.id
  where (t.due_at at time zone 'Asia/Kolkata')::date = (now() at time zone 'Asia/Kolkata')::date
    and t.status not in ('in_review', 'done', 'cancelled');
$$;

-- A new manager or shoot incharge of a production plan
create or replace function public.dc_notify_plan_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.dc_current_team_member_id();
begin
  insert into public.dc_notifications (recipient_id, type, actor_team_member_id, production_plan_id)
  select person.id, 'plan_assigned', v_actor, new.id
  from (select new.manager_id as id union select new.shoot_incharge_id) person
  where person.id <> v_actor
    and person.id is distinct from old.manager_id
    and person.id is distinct from old.shoot_incharge_id;
  return null;
exception when others then
  raise warning 'A notification about a plan failed: %', sqlerrm;
  return null;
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
    and not exists (select 1 from public.dc_roles r where r.id = m.role_id and r.is_admin);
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
      and not exists (select 1 from public.dc_roles r where r.id = m.role_id and r.is_admin)
    where s.production_plan_id = new.production_plan_id and s.ended_at is null
  ) person
  where person.id is not null and person.id is distinct from v_actor;
  return null;
exception when others then
  raise warning 'A notification about plan content failed: %', sqlerrm;
  return null;
end;
$$;

-- Content that waits for the client now. A plan has one unread notification with the number of its contents that wait
create or replace function public.dc_notify_client_approval()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.dc_current_team_member_id();
  v_count integer;
begin
  if v_actor is null or old.client_approval = 'pending' or new.client_approval <> 'pending'
    or new.shoot_completed or new.moved_to_post_id is not null then
    return null;
  end if;

  -- One at a time, so two requests at the same moment do not both start a row
  perform pg_advisory_xact_lock(hashtext('dc_notify_client_approval'), hashtext(new.production_plan_id::text));

  select count(*) into v_count
  from public.dc_production_plan_items
  where production_plan_id = new.production_plan_id
    and client_approval = 'pending' and not shoot_completed and moved_to_post_id is null;

  update public.dc_notifications n
  set count = v_count, actor_team_member_id = v_actor, created_at = now()
  from public.dc_production_plans p
  where p.id = new.production_plan_id
    and n.production_plan_id = p.id
    and n.recipient_client_id = p.client_id
    and n.type = 'approval_needed'
    and n.read_at is null;
  if not found then
    insert into public.dc_notifications (recipient_client_id, type, actor_team_member_id, production_plan_id, count)
    select client_id, 'approval_needed', v_actor, id, v_count
    from public.dc_production_plans
    where id = new.production_plan_id;
  end if;
  return null;
exception when others then
  raise warning 'A notification about an approval failed: %', sqlerrm;
  return null;
end;
$$;

-- A shoot that is booked, moved or cancelled: everyone in the organisation who may change shoots, and the shoot
-- incharge of its plan. The client hears what the team does, also that the shoot is completed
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
  elsif new.status = 'completed' and old.status <> 'completed' then
    v_type := 'shoot_completed';
  elsif (new.shoot_date, new.start_time, new.end_time) is distinct from (old.shoot_date, old.start_time, old.end_time) then
    v_type := 'shoot_moved';
  end if;
  if v_type is null or coalesce(v_actor, v_client) is null then
    return null;
  end if;

  insert into public.dc_notifications (recipient_id, type, actor_team_member_id, actor_client_id, shoot_booking_id)
  select m.id, v_type, v_actor, v_client, new.id
  from public.dc_team_members m
  where m.organisation_id = new.organisation_id
    and v_type <> 'shoot_completed'
    and m.id is distinct from v_actor
    and (public.dc_member_permission(m.id, 'shoots', 'update') is not null
      or m.id = (select shoot_incharge_id from public.dc_production_plans where id = new.production_plan_id));

  insert into public.dc_notifications (recipient_client_id, type, actor_team_member_id, shoot_booking_id)
  select new.client_id, v_type, v_actor, new.id
  where v_actor is not null;
  return null;
exception when others then
  raise warning 'A notification about a shoot failed: %', sqlerrm;
  return null;
end;
$$;

-- Every table

-- Keep updated_at current
create or replace function public.dc_handle_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Triggers

create trigger dc_on_auth_user_created after insert on auth.users
  for each row execute function public.dc_handle_new_user();
create trigger set_updated_at before update on public.dc_organisations
  for each row execute function public.dc_handle_updated_at();
create trigger set_updated_at before update on public.dc_organisation_keys
  for each row execute function public.dc_handle_updated_at();
create trigger set_updated_at before update on public.dc_roles
  for each row execute function public.dc_handle_updated_at();
create trigger check_email_is_free before insert or update of email on public.dc_team_members
  for each row execute function public.dc_check_email_is_free();
create trigger keep_one_admin_on_change after update on public.dc_team_members
  for each row when (old.role_id is distinct from new.role_id) execute function public.dc_keep_one_admin();
create trigger keep_one_admin_on_delete after delete on public.dc_team_members
  for each row execute function public.dc_keep_one_admin();
create trigger on_team_member_deleted before delete on public.dc_team_members
  for each row execute function public.dc_handle_team_member_deleted();
create trigger on_team_member_portal_link after insert or update of email on public.dc_team_members
  for each row execute function public.dc_handle_team_member_portal_link();
create trigger set_updated_at before update on public.dc_team_members
  for each row execute function public.dc_handle_updated_at();
create trigger check_email_is_free before insert or update of email on public.dc_clients
  for each row execute function public.dc_check_email_is_free();
create trigger clients_audit after insert or delete or update on public.dc_clients
  for each row execute function public.dc_clients_audit();
create trigger on_client_deleted before delete on public.dc_clients
  for each row execute function public.dc_handle_client_deleted();
create trigger on_client_portal_link after insert or update of email on public.dc_clients
  for each row execute function public.dc_handle_client_portal_link();
create trigger set_created_by before insert or update on public.dc_clients
  for each row execute function public.dc_set_created_by();
create trigger set_updated_at before update on public.dc_clients
  for each row execute function public.dc_handle_updated_at();
create trigger guard_assigned_work before update on public.dc_sm_projects
  for each row execute function public.dc_guard_assigned_work();
create trigger set_created_by before insert or update on public.dc_sm_projects
  for each row execute function public.dc_set_created_by();
create trigger set_updated_at before update on public.dc_sm_projects
  for each row execute function public.dc_handle_updated_at();
create trigger set_updated_at before update on public.dc_sm_project_team_members
  for each row execute function public.dc_handle_updated_at();
create trigger guard_assigned_work before update on public.dc_dev_projects
  for each row execute function public.dc_guard_assigned_work();
create trigger set_created_by before insert or update on public.dc_dev_projects
  for each row execute function public.dc_set_created_by();
create trigger set_updated_at before update on public.dc_dev_projects
  for each row execute function public.dc_handle_updated_at();
create trigger set_updated_at before update on public.dc_dev_project_team_members
  for each row execute function public.dc_handle_updated_at();
create trigger guard_assigned_work before update on public.dc_other_projects
  for each row execute function public.dc_guard_assigned_work();
create trigger set_created_by before insert or update on public.dc_other_projects
  for each row execute function public.dc_set_created_by();
create trigger set_updated_at before update on public.dc_other_projects
  for each row execute function public.dc_handle_updated_at();
create trigger set_updated_at before update on public.dc_other_project_team_members
  for each row execute function public.dc_handle_updated_at();
create trigger guard_assigned_work before update on public.dc_production_plans
  for each row execute function public.dc_guard_assigned_work();
create trigger set_created_by before insert or update on public.dc_production_plans
  for each row execute function public.dc_set_created_by();
create trigger set_updated_at before update on public.dc_production_plans
  for each row execute function public.dc_handle_updated_at();
create trigger notify_plan_role after insert or update of manager_id, shoot_incharge_id on public.dc_production_plans
  for each row execute function public.dc_notify_plan_role();
create trigger set_updated_at before update on public.dc_production_plan_team_members
  for each row execute function public.dc_handle_updated_at();
create trigger notify_plan_member after insert on public.dc_production_plan_team_members
  for each row execute function public.dc_notify_plan_member();
create trigger check_post_project before update of project_id on public.dc_posts
  for each row execute function public.dc_check_post_project();
create trigger set_created_by before insert or update on public.dc_posts
  for each row execute function public.dc_set_created_by();
create trigger set_updated_at before update on public.dc_posts
  for each row execute function public.dc_handle_updated_at();
create trigger guard_plan_item_approvals before insert or update on public.dc_production_plan_items
  for each row execute function public.dc_guard_plan_item_approvals();
create trigger set_updated_at before update on public.dc_production_plan_items
  for each row execute function public.dc_handle_updated_at();
create trigger notify_plan_approvals
  after update of manager_approval, shoot_incharge_approval, client_approval on public.dc_production_plan_items
  for each row execute function public.dc_notify_plan_approvals();
create trigger notify_client_approval after insert or update of client_approval on public.dc_production_plan_items
  for each row execute function public.dc_notify_client_approval();
create trigger set_updated_at before update on public.dc_shoot_bookings
  for each row execute function public.dc_handle_updated_at();
create trigger notify_shoot
  after insert or update of status, shoot_date, start_time, end_time on public.dc_shoot_bookings
  for each row execute function public.dc_notify_shoot();
create trigger guard_task_workflow before update on public.dc_tasks
  for each row execute function public.dc_guard_task_workflow();
create trigger inherit_task_project before insert on public.dc_tasks
  for each row when (new.parent_id is not null) execute function public.dc_inherit_task_project();
create trigger log_task_field_changes after update on public.dc_tasks
  for each row execute function public.dc_log_task_field_changes();
create trigger move_child_tasks after update of sm_project_id, dev_project_id, other_project_id, client_visible on public.dc_tasks
  for each row when (
    (old.sm_project_id, old.dev_project_id, old.other_project_id, old.client_visible)
    is distinct from (new.sm_project_id, new.dev_project_id, new.other_project_id, new.client_visible)
  ) execute function public.dc_move_child_tasks();
create trigger set_task_key before insert or update on public.dc_tasks
  for each row execute function public.dc_set_task_key();
create trigger set_task_completed_at before insert or update of status on public.dc_tasks
  for each row execute function public.dc_set_task_completed_at();
create trigger set_updated_at before update on public.dc_tasks
  for each row execute function public.dc_handle_updated_at();
create trigger notify_task_status after update of status, reviewer_id on public.dc_tasks
  for each row execute function public.dc_notify_task_status();
create trigger notify_assignee after insert on public.dc_task_assignees
  for each row execute function public.dc_notify_assignee();
create trigger notify_comment after insert or update of mentioned_team_member_ids, deleted_at on public.dc_task_comments
  for each row execute function public.dc_notify_comment();
create trigger notify_changes_requested after insert on public.dc_task_activity
  for each row when (new.action = 'request_changes' and new.field = 'note')
  execute function public.dc_notify_changes_requested();
create trigger set_updated_at before update on public.dc_team_todos
  for each row execute function public.dc_handle_updated_at();
create trigger leads_after_write after insert or delete or update on public.dc_leads
  for each row execute function public.dc_leads_after_write();
create trigger leads_before_write before insert or update on public.dc_leads
  for each row execute function public.dc_leads_before_write();
create trigger notify_new_leads after insert on public.dc_leads
  referencing new table as new_rows
  for each statement execute function public.dc_notify_lead_owners();
create trigger notify_lead_owners after update on public.dc_leads
  referencing old table as old_rows new table as new_rows
  for each statement execute function public.dc_notify_lead_owners();
create trigger set_updated_at before update on public.dc_leads
  for each row execute function public.dc_handle_updated_at();
create trigger lead_notes_after_write after insert or update on public.dc_lead_notes
  for each row execute function public.dc_lead_activity_after_write();
create trigger lead_notes_before_write before insert or update on public.dc_lead_notes
  for each row execute function public.dc_lead_activity_before_write();
create trigger set_updated_at before update on public.dc_lead_notes
  for each row execute function public.dc_handle_updated_at();
create trigger lead_follow_ups_before_write before insert or update on public.dc_lead_follow_ups
  for each row execute function public.dc_lead_follow_ups_before_write();
create trigger lead_follow_ups_sync_lead after insert or delete or update on public.dc_lead_follow_ups
  for each row execute function public.dc_lead_follow_ups_sync_lead();
create trigger set_updated_at before update on public.dc_lead_follow_ups
  for each row execute function public.dc_handle_updated_at();
create trigger lead_tasks_after_write after insert or update on public.dc_lead_tasks
  for each row execute function public.dc_lead_activity_after_write();
create trigger lead_tasks_before_write before insert or update on public.dc_lead_tasks
  for each row execute function public.dc_lead_activity_before_write();
create trigger set_updated_at before update on public.dc_lead_tasks
  for each row execute function public.dc_handle_updated_at();
create trigger lead_meetings_after_write after insert or update on public.dc_lead_meetings
  for each row execute function public.dc_lead_activity_after_write();
create trigger lead_meetings_before_write before insert or update on public.dc_lead_meetings
  for each row execute function public.dc_lead_activity_before_write();
create trigger set_updated_at before update on public.dc_lead_meetings
  for each row execute function public.dc_handle_updated_at();
create trigger lead_calls_after_write after insert or update on public.dc_lead_calls
  for each row execute function public.dc_lead_activity_after_write();
create trigger lead_calls_before_write before insert or update on public.dc_lead_calls
  for each row execute function public.dc_lead_activity_before_write();
create trigger set_updated_at before update on public.dc_lead_calls
  for each row execute function public.dc_handle_updated_at();
create trigger set_updated_at before update on public.dc_assignment_rules
  for each row execute function public.dc_handle_updated_at();
create trigger set_updated_at before update on public.dc_crm_picklists
  for each row execute function public.dc_handle_updated_at();
create trigger set_updated_at before update on public.dc_crm_settings
  for each row execute function public.dc_handle_updated_at();
create trigger set_updated_at before update on public.dc_crm_user_preferences
  for each row execute function public.dc_handle_updated_at();
create trigger set_updated_at before update on public.dc_growth_ad_accounts
  for each row execute function public.dc_handle_updated_at();
create trigger set_updated_at before update on public.dc_growth_adsets
  for each row execute function public.dc_handle_updated_at();
create trigger set_updated_at before update on public.dc_growth_ads
  for each row execute function public.dc_handle_updated_at();
create trigger set_updated_at before update on public.dc_growth_campaign_daily_metrics
  for each row execute function public.dc_handle_updated_at();
create trigger set_updated_at before update on public.dc_growth_adset_daily_metrics
  for each row execute function public.dc_handle_updated_at();
create trigger set_updated_at before update on public.dc_growth_ad_daily_metrics
  for each row execute function public.dc_handle_updated_at();
create trigger set_updated_at before update on public.dc_growth_benchmarks
  for each row execute function public.dc_handle_updated_at();
create trigger set_updated_at before update on public.dc_growth_organic_accounts
  for each row execute function public.dc_handle_updated_at();
create trigger set_updated_at before update on public.dc_growth_organic_profiles
  for each row execute function public.dc_handle_updated_at();

-- What a row names is of its own organisation. Tables without this trigger name only the person who is signed in, are
-- written only by functions, or have an access rule for it (the teams of projects and plans)
create trigger check_same_organisation after insert or update on public.dc_team_members
  for each row execute function public.dc_check_same_organisation('role_id', 'dc_roles');
create trigger check_same_organisation after insert or update on public.dc_clients
  for each row execute function public.dc_check_same_organisation(
    'account_owner_id', 'dc_team_members',
    'created_by', 'dc_team_members',
    'source_lead_id', 'dc_leads');
create trigger check_same_organisation after insert or update on public.dc_sm_projects
  for each row execute function public.dc_check_same_organisation(
    'client_id', 'dc_clients',
    'manager_id', 'dc_team_members',
    'created_by', 'dc_team_members');
create trigger check_same_organisation after insert or update on public.dc_dev_projects
  for each row execute function public.dc_check_same_organisation(
    'client_id', 'dc_clients',
    'manager_id', 'dc_team_members',
    'created_by', 'dc_team_members');
create trigger check_same_organisation after insert or update on public.dc_other_projects
  for each row execute function public.dc_check_same_organisation(
    'client_id', 'dc_clients',
    'manager_id', 'dc_team_members',
    'created_by', 'dc_team_members');
create trigger check_same_organisation after insert or update on public.dc_production_plans
  for each row execute function public.dc_check_same_organisation(
    'client_id', 'dc_clients',
    'manager_id', 'dc_team_members',
    'shoot_incharge_id', 'dc_team_members',
    'created_by', 'dc_team_members');
create trigger check_same_organisation after insert or update on public.dc_posts
  for each row execute function public.dc_check_same_organisation(
    'project_id', 'dc_sm_projects',
    'created_by', 'dc_team_members',
    'source_production_plan_item_id', 'dc_production_plan_items');
create trigger check_same_organisation after insert or update on public.dc_production_plan_items
  for each row execute function public.dc_check_same_organisation(
    'production_plan_id', 'dc_production_plans',
    'moved_to_post_id', 'dc_posts');
create trigger check_same_organisation after insert or update on public.dc_post_approval_requests
  for each row execute function public.dc_check_same_organisation(
    'project_id', 'dc_sm_projects',
    'requested_by_team_member_id', 'dc_team_members',
    'reviewed_by_team_member_id', 'dc_team_members',
    'approved_post_id', 'dc_posts');
create trigger check_same_organisation after insert or update on public.dc_shoot_bookings
  for each row execute function public.dc_check_same_organisation(
    'client_id', 'dc_clients',
    'production_plan_id', 'dc_production_plans');
create trigger check_same_organisation after insert or update on public.dc_tasks
  for each row execute function public.dc_check_same_organisation(
    'sm_project_id', 'dc_sm_projects',
    'dev_project_id', 'dc_dev_projects',
    'other_project_id', 'dc_other_projects',
    'parent_id', 'dc_tasks',
    'created_by_team_member_id', 'dc_team_members',
    'reviewer_id', 'dc_team_members');
create trigger check_same_organisation after insert or update on public.dc_task_assignees
  for each row execute function public.dc_check_same_organisation(
    'task_id', 'dc_tasks',
    'team_member_id', 'dc_team_members');
create trigger check_same_organisation after insert or update on public.dc_task_followers
  for each row execute function public.dc_check_same_organisation(
    'task_id', 'dc_tasks',
    'team_member_id', 'dc_team_members');
create trigger check_same_organisation after insert or update on public.dc_task_checklist_items
  for each row execute function public.dc_check_same_organisation(
    'task_id', 'dc_tasks',
    'created_by', 'dc_team_members',
    'done_by', 'dc_team_members');
create trigger check_same_organisation after insert or update on public.dc_task_comments
  for each row execute function public.dc_check_same_organisation(
    'task_id', 'dc_tasks',
    'author_team_member_id', 'dc_team_members',
    'mentioned_team_member_ids', 'dc_team_members',
    'author_client_id', 'dc_clients',
    'mentioned_client_ids', 'dc_clients',
    'parent_comment_id', 'dc_task_comments');
create trigger check_same_organisation after insert or update on public.dc_task_files
  for each row execute function public.dc_check_same_organisation(
    'task_id', 'dc_tasks',
    'author_team_member_id', 'dc_team_members',
    'author_client_id', 'dc_clients');
create trigger check_same_organisation after insert or update on public.dc_task_comment_reads
  for each row execute function public.dc_check_same_organisation(
    'task_id', 'dc_tasks',
    'team_member_id', 'dc_team_members');
create trigger check_same_organisation after insert or update on public.dc_leads
  for each row execute function public.dc_check_same_organisation(
    'owner_id', 'dc_team_members',
    'created_by', 'dc_team_members',
    'deleted_by', 'dc_team_members',
    'converted_client_id', 'dc_clients');
create trigger check_same_organisation after insert or update on public.dc_lead_notes
  for each row execute function public.dc_check_same_organisation(
    'lead_id', 'dc_leads',
    'author_id', 'dc_team_members');
create trigger check_same_organisation after insert or update on public.dc_lead_follow_ups
  for each row execute function public.dc_check_same_organisation(
    'lead_id', 'dc_leads',
    'owner_id', 'dc_team_members');
create trigger check_same_organisation after insert or update on public.dc_lead_tasks
  for each row execute function public.dc_check_same_organisation(
    'lead_id', 'dc_leads',
    'owner_id', 'dc_team_members',
    'created_by', 'dc_team_members');
create trigger check_same_organisation after insert or update on public.dc_lead_meetings
  for each row execute function public.dc_check_same_organisation(
    'lead_id', 'dc_leads',
    'owner_id', 'dc_team_members',
    'created_by', 'dc_team_members',
    'attendee_ids', 'dc_team_members');
create trigger check_same_organisation after insert or update on public.dc_lead_calls
  for each row execute function public.dc_check_same_organisation(
    'lead_id', 'dc_leads',
    'owner_id', 'dc_team_members',
    'created_by', 'dc_team_members');
create trigger check_same_organisation after insert or update on public.dc_assignment_rules
  for each row execute function public.dc_check_same_organisation('member_ids', 'dc_team_members');
create trigger check_same_organisation after insert or update on public.dc_crm_settings
  for each row execute function public.dc_check_same_organisation('fallback_owner_id', 'dc_team_members');
create trigger check_same_organisation after insert or update on public.dc_growth_ad_accounts
  for each row execute function public.dc_check_same_organisation('client_id', 'dc_clients');
create trigger check_same_organisation after insert or update on public.dc_growth_organic_accounts
  for each row execute function public.dc_check_same_organisation('client_id', 'dc_clients');

-- Timed jobs

-- Every day at 09:00 in India, which is 03:30 UTC: tell people what is due today
create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule('dc_notify_due_tasks', '30 3 * * *', 'select public.dc_notify_due_tasks()');
