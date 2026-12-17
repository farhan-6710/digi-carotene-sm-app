-- Migration 131: the database enforces team roles (docs/SECURITY.md, "Team roles").
-- Before this, any team user could change almost every table through the API, and some
-- tables (posts, team_members, seats) were open to every signed-in user.
-- Mirrors src/shared/constants/roleAccess.ts. Tasks (118) and the Sales CRM (108) are unchanged.
-- Growth tables: migration 132.

-- Everyone who works on client projects. Sales roles use only the CRM and tasks.
create or replace function public.is_delivery_team()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.current_team_role() in ('admin', 'manager', 'sm_executive', 'editor'), false);
$$;

-- SM, dev and other projects the user manages or has an active seat on.
create or replace function public.my_project_ids()
returns setof uuid language sql stable security definer set search_path = public as $$
  select id from public.sm_projects where manager_id = public.current_team_member_id()
  union select id from public.dev_projects where manager_id = public.current_team_member_id()
  union select id from public.other_projects where manager_id = public.current_team_member_id()
  union select project_id from public.sm_project_team_members
    where member_id = public.current_team_member_id() and ended_at is null
  union select project_id from public.dev_project_team_members
    where member_id = public.current_team_member_id() and ended_at is null
  union select project_id from public.other_project_team_members
    where member_id = public.current_team_member_id() and ended_at is null;
$$;

-- Production plans the user manages, is shoot incharge of, or has an active seat on.
create or replace function public.my_plan_ids()
returns setof uuid language sql stable security definer set search_path = public as $$
  select id from public.production_plans
    where public.current_team_member_id() in (manager_id, shoot_incharge_id)
  union select production_plan_id from public.production_plan_team_members
    where member_id = public.current_team_member_id() and ended_at is null;
$$;

-- People. Only admins change the roster, and nobody writes `profiles` from the browser:
-- link_profile_by_email and the delete triggers keep it in step with the roster.
drop policy if exists "Authenticated users manage team members" on public.team_members;
create policy "Team and clients read team members" on public.team_members for select to authenticated
  using ((select public.is_team_profile()) or (select public.current_profile_client_id()) is not null);
create policy "Admins manage team members" on public.team_members for all to authenticated
  using ((select public.current_team_role()) = 'admin')
  with check ((select public.current_team_role()) = 'admin');

drop policy if exists "Users update own profile" on public.profiles;
drop policy if exists "Staff update any profile" on public.profiles;
revoke insert, update, delete, truncate on public.profiles from anon, authenticated;

-- Projects: admins all; managers their own; everyone else reads the ones they work on.
-- A project is also readable through any of its tasks the user can see (118).
do $$
declare
  r record;
begin
  for r in select * from (values
    ('sm_projects', 'sm_project_team_members', 'sm_project_id', 'sm project'),
    ('dev_projects', 'dev_project_team_members', 'dev_project_id', 'dev project'),
    ('other_projects', 'other_project_team_members', 'other_project_id', 'other project')
  ) as v (projects, seats, task_column, label)
  loop
    execute format('drop policy if exists %I on public.%I', 'Team manage ' || r.label || 's', r.projects);
    execute format($p$create policy %I on public.%I for select to authenticated using (
      (select public.current_team_role()) = 'admin'
      or manager_id = (select public.current_team_member_id())
      or id in (select public.my_project_ids())
      or exists (select 1 from public.tasks t where t.%I = %I.id)
    )$p$, 'Team read ' || r.label || 's', r.projects, r.task_column, r.projects);
    execute format($p$create policy %I on public.%I for insert to authenticated with check (
      (select public.current_team_role()) = 'admin'
      or ((select public.current_team_role()) = 'manager'
        and manager_id = (select public.current_team_member_id()))
    )$p$, 'Team create ' || r.label || 's', r.projects);
    -- guard_assigned_work limits which columns non-managers may change.
    execute format($p$create policy %I on public.%I for update to authenticated
      using ((select public.current_team_role()) = 'admin' or id in (select public.my_project_ids()))
      with check ((select public.is_team_profile()))
    $p$, 'Team update ' || r.label || 's', r.projects);
    execute format($p$create policy %I on public.%I for delete to authenticated using (
      (select public.current_team_role()) = 'admin'
      or ((select public.current_team_role()) = 'manager' and id in (select public.my_project_ids()))
    )$p$, 'Team delete ' || r.label || 's', r.projects);

    -- Seats: readable with the project; changed by admins and that project's managers.
    execute format('drop policy if exists %I on public.%I',
      'Authenticated users manage ' || r.label || ' team members', r.seats);
    execute format($p$create policy %I on public.%I for select to authenticated
      using (project_id in (select id from public.%I))
    $p$, 'Read ' || r.label || ' team members', r.seats, r.projects);
    execute format($p$create policy %I on public.%I for all to authenticated
      using ((select public.current_team_role()) = 'admin'
        or ((select public.current_team_role()) = 'manager' and project_id in (select public.my_project_ids())))
      with check ((select public.current_team_role()) = 'admin'
        or ((select public.current_team_role()) = 'manager' and project_id in (select public.my_project_ids())))
    $p$, 'Managers manage ' || r.label || ' team members', r.seats);
  end loop;
end;
$$;

-- Posts: admins all; managers and SM executives on their projects; editors read.
drop policy if exists "Authenticated users manage posts" on public.posts;
create policy "Team read posts" on public.posts for select to authenticated
  using ((select public.current_team_role()) = 'admin' or project_id in (select public.my_project_ids()));
-- An SM executive's backdated post goes through post_approval_requests, except one moved from a plan.
create policy "Team create posts" on public.posts for insert to authenticated with check (
  (select public.current_team_role()) = 'admin'
  or (project_id in (select public.my_project_ids()) and (
    (select public.current_team_role()) = 'manager'
    or ((select public.current_team_role()) = 'sm_executive' and (
      to_be_posted_date + to_be_posted_time::time >= (now() at time zone 'Asia/Kolkata') - interval '5 minutes'
      or source_production_plan_item_id in (select id from public.production_plan_items)
    ))
  ))
);
create policy "Team update posts" on public.posts for update to authenticated
  using ((select public.current_team_role()) = 'admin'
    or ((select public.current_team_role()) in ('manager', 'sm_executive')
      and project_id in (select public.my_project_ids())))
  with check ((select public.current_team_role()) = 'admin'
    or ((select public.current_team_role()) in ('manager', 'sm_executive')
      and project_id in (select public.my_project_ids())));
create policy "Team delete posts" on public.posts for delete to authenticated
  using ((select public.current_team_role()) = 'admin'
    or ((select public.current_team_role()) in ('manager', 'sm_executive')
      and project_id in (select public.my_project_ids())));

-- Approval requests: raised for yourself; reviewed by an admin or the project's manager.
drop policy if exists "Authenticated users manage post approval requests" on public.post_approval_requests;
create policy "Team read post approval requests" on public.post_approval_requests for select to authenticated
  using ((select public.current_team_role()) = 'admin'
    or requested_by_team_member_id = (select public.current_team_member_id())
    or project_id in (select id from public.sm_projects where manager_id = (select public.current_team_member_id())));
create policy "Team raise post approval requests" on public.post_approval_requests for insert to authenticated
  with check (requested_by_team_member_id = (select public.current_team_member_id())
    and status = 'pending' and reviewed_by_team_member_id is null
    and ((select public.current_team_role()) = 'admin' or project_id in (select public.my_project_ids())));
create policy "Reviewers update post approval requests" on public.post_approval_requests for update to authenticated
  using ((select public.current_team_role()) = 'admin'
    or project_id in (select id from public.sm_projects where manager_id = (select public.current_team_member_id())));
create policy "Admins delete post approval requests" on public.post_approval_requests for delete to authenticated
  using ((select public.current_team_role()) = 'admin');

-- Production plans: admins manage; the plan's people read it and edit its content.
drop policy if exists "Team manage production plans" on public.production_plans;
create policy "Team read production plans" on public.production_plans for select to authenticated
  using ((select public.current_team_role()) = 'admin' or id in (select public.my_plan_ids()));
create policy "Admins manage production plans" on public.production_plans for all to authenticated
  using ((select public.current_team_role()) = 'admin')
  with check ((select public.current_team_role()) = 'admin');
create policy "Plan managers share production plans" on public.production_plans for update to authenticated
  using (manager_id = (select public.current_team_member_id()))
  with check (manager_id = (select public.current_team_member_id()));

drop policy if exists "Authenticated users manage production plan team members" on public.production_plan_team_members;
create policy "Read production plan team members" on public.production_plan_team_members for select to authenticated
  using (production_plan_id in (select id from public.production_plans));
create policy "Admins manage production plan team members" on public.production_plan_team_members for all to authenticated
  using ((select public.current_team_role()) = 'admin')
  with check ((select public.current_team_role()) = 'admin');

drop policy if exists "Team manage production plan items" on public.production_plan_items;
create policy "Team manage production plan items" on public.production_plan_items for all to authenticated
  using ((select public.current_team_role()) = 'admin' or production_plan_id in (select public.my_plan_ids()))
  with check ((select public.current_team_role()) = 'admin' or production_plan_id in (select public.my_plan_ids()));

-- Clients: admins and managers manage; sales roles read (to match leads);
-- others read the clients of projects and plans they can see.
drop policy if exists "Team manage clients" on public.clients;
create policy "Team read clients" on public.clients for select to authenticated using (
  (select public.current_team_role()) in ('admin', 'manager', 'sales_manager', 'sales_executive')
  or id in (select client_id from public.sm_projects)
  or id in (select client_id from public.dev_projects)
  or id in (select client_id from public.other_projects)
  or id in (select client_id from public.production_plans)
);
create policy "Managers manage clients" on public.clients for all to authenticated
  using ((select public.current_team_role()) in ('admin', 'manager'))
  with check ((select public.current_team_role()) in ('admin', 'manager'));

-- Project chat: admins, the project's people and its client. Authors edit their own messages.
drop policy if exists "Authenticated users manage project messages" on public.project_messages;
create policy "Read project messages" on public.project_messages for select to authenticated
  using ((select public.current_team_role()) = 'admin'
    or sm_project_id in (select public.my_project_ids())
    or sm_project_id in (select id from public.sm_projects where client_id = (select public.current_profile_client_id())));
create policy "Team post project messages" on public.project_messages for insert to authenticated
  with check (author_team_member_id = (select public.current_team_member_id()) and author_client_id is null
    and ((select public.current_team_role()) = 'admin' or sm_project_id in (select public.my_project_ids())));
create policy "Portal users post project messages" on public.project_messages for insert to authenticated
  with check (author_client_id = (select public.current_profile_client_id()) and author_team_member_id is null
    and sm_project_id in (select id from public.sm_projects where client_id = (select public.current_profile_client_id())));
create policy "Authors update project messages" on public.project_messages for update to authenticated
  using (author_team_member_id = (select public.current_team_member_id())
    or author_client_id = (select public.current_profile_client_id()));
create policy "Authors and admins delete project messages" on public.project_messages for delete to authenticated
  using (author_team_member_id = (select public.current_team_member_id())
    or author_client_id = (select public.current_profile_client_id())
    or (select public.current_team_role()) = 'admin');

-- Notifications: your own. Managers also clear a post approval for every reviewer.
drop policy if exists "Authenticated users manage notifications" on public.notifications;
create policy "Team read own notifications" on public.notifications for select to authenticated
  using (recipient_team_member_id = (select public.current_team_member_id())
    or (notification_type = 'approval' and (select public.current_team_role()) in ('admin', 'manager')));
create policy "Team update own notifications" on public.notifications for update to authenticated
  using (recipient_team_member_id = (select public.current_team_member_id())
    or (notification_type = 'approval' and (select public.current_team_role()) in ('admin', 'manager')));
create policy "Team create notifications" on public.notifications for insert to authenticated
  with check ((select public.is_team_profile()));

drop policy if exists "Authenticated users manage team todos" on public.team_todos;
create policy "Team manage own todos" on public.team_todos for all to authenticated
  using (team_member_id = (select public.current_team_member_id()))
  with check (team_member_id = (select public.current_team_member_id()));

drop policy if exists "Team read shoot bookings" on public.shoot_bookings;
create policy "Team read shoot bookings" on public.shoot_bookings for select to authenticated
  using ((select public.is_delivery_team()));

-- Unused since migration 116.
drop policy if exists "Authenticated users manage task tags" on public.task_tags;

-- RLS picks rows, not columns. Below manager level, assigned work allows only:
-- SM executives the social links; the project or plan manager the share link.
create or replace function public.guard_assigned_work()
returns trigger language plpgsql set search_path = public as $$
declare
  v_role text := public.current_team_role();
  v_allowed text[] := array['updated_at'];
begin
  if current_user <> 'authenticated' or v_role = 'admin'
    or (v_role = 'manager' and tg_table_name <> 'production_plans') then
    return new;
  end if;
  if v_role = 'sm_executive' then
    v_allowed := v_allowed || 'socials'::text;
  end if;
  if old.manager_id = public.current_team_member_id() then
    v_allowed := v_allowed || 'share_token'::text;
  end if;
  if to_jsonb(new) - v_allowed is distinct from to_jsonb(old) - v_allowed then
    raise exception 'Your role cannot change this.';
  end if;
  return new;
end;
$$;

create trigger guard_assigned_work before update on public.sm_projects
  for each row execute function public.guard_assigned_work();
create trigger guard_assigned_work before update on public.dev_projects
  for each row execute function public.guard_assigned_work();
create trigger guard_assigned_work before update on public.other_projects
  for each row execute function public.guard_assigned_work();
create trigger guard_assigned_work before update on public.production_plans
  for each row execute function public.guard_assigned_work();

-- Plan content approvals belong to people: clients change only the client approval; the shoot
-- incharge their own approval; the plan manager or shoot incharge "shoot completed".
create or replace function public.guard_plan_item_approvals()
returns trigger language plpgsql set search_path = public as $$
declare
  v_me uuid := public.current_team_member_id();
  v_role text := public.current_team_role();
  v_plan public.production_plans%rowtype;
  v_old public.production_plan_items%rowtype;
begin
  if current_user <> 'authenticated' or v_role in ('admin', 'manager') then
    return new;
  end if;

  if v_me is null then
    if to_jsonb(new) - array['client_approval', 'updated_at']
      is distinct from to_jsonb(old) - array['client_approval', 'updated_at'] then
      raise exception 'You can only change the client approval.';
    end if;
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
  select * into v_plan from public.production_plans where id = new.production_plan_id;

  if (new.manager_approval, new.client_approval) is distinct from (v_old.manager_approval, v_old.client_approval) then
    raise exception 'Only an admin or manager can change this approval.';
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

create trigger guard_plan_item_approvals before insert or update on public.production_plan_items
  for each row execute function public.guard_plan_item_approvals();

-- Helpers the browser should not call.
drop function if exists public.is_admin(); -- unused; returned true for plain signed-up users
revoke execute on function public.is_team_member_email(text) from public, anon, authenticated;
revoke execute on function public.crm_audit(text, uuid, text, text, text) from public, anon, authenticated;
revoke execute on function public.link_profile_by_email(text) from public, anon;
grant execute on function public.link_profile_by_email(text) to authenticated;
