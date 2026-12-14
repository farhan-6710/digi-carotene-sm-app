-- Migration 118: task permissions in the database and optimistic locking
-- (docs/product/task-management.md, Phase 3b). Client (portal) policies are unchanged.
-- "Manager level" means the team role admin or manager.

create or replace function public.is_task_manager()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.current_team_role() in ('admin', 'manager'), false);
$$;

create or replace function public.manages_task_project(p_sm uuid, p_dev uuid, p_other uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.sm_projects where id = p_sm and manager_id = public.current_team_member_id())
    or exists (select 1 from public.dev_projects where id = p_dev and manager_id = public.current_team_member_id())
    or exists (select 1 from public.other_projects where id = p_other and manager_id = public.current_team_member_id());
$$;

-- Project manager or active project teammate.
create or replace function public.works_on_task_project(p_sm uuid, p_dev uuid, p_other uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.manages_task_project(p_sm, p_dev, p_other)
    or exists (select 1 from public.sm_project_team_members
      where project_id = p_sm and member_id = public.current_team_member_id() and ended_at is null)
    or exists (select 1 from public.dev_project_team_members
      where project_id = p_dev and member_id = public.current_team_member_id() and ended_at is null)
    or exists (select 1 from public.other_project_team_members
      where project_id = p_other and member_id = public.current_team_member_id() and ended_at is null);
$$;

create or replace function public.is_task_assignee(p_task_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.task_assignees
    where task_id = p_task_id and team_member_id = public.current_team_member_id());
$$;

-- Assignee or follower of the task, its parent or a subtask; or raiser or reviewer of its parent.
create or replace function public.is_linked_to_task(p_task_id uuid, p_parent_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  with related as (
    select p_task_id as id
    union select p_parent_id
    union select id from public.tasks where parent_id = p_task_id
  )
  select exists (select 1 from public.task_assignees a join related r on r.id = a.task_id
      where a.team_member_id = public.current_team_member_id())
    or exists (select 1 from public.task_followers f join related r on r.id = f.task_id
      where f.team_member_id = public.current_team_member_id())
    or exists (select 1 from public.tasks p where p.id = p_parent_id
      and public.current_team_member_id() in (p.created_by_team_member_id, p.reviewer_id));
$$;

create or replace function public.can_see_task(p_task_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.tasks t where t.id = p_task_id and (
    public.is_task_manager()
    or public.current_team_member_id() in (t.created_by_team_member_id, t.reviewer_id)
    or public.works_on_task_project(t.sm_project_id, t.dev_project_id, t.other_project_id)
    or public.is_linked_to_task(t.id, t.parent_id)
  ));
$$;

-- Who may change a task's assignees and followers.
create or replace function public.can_manage_task_people(p_task_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.tasks t where t.id = p_task_id and (
    public.is_task_manager()
    or t.created_by_team_member_id = public.current_team_member_id()
    or public.works_on_task_project(t.sm_project_id, t.dev_project_id, t.other_project_id)
  ));
$$;

drop policy if exists "Team manage tasks" on public.tasks;

-- Uses the row's own columns so that insert ... returning can see the new row.
create policy "Team read tasks" on public.tasks for select to authenticated
  using (
    public.is_task_manager()
    or public.current_team_member_id() in (created_by_team_member_id, reviewer_id)
    or public.works_on_task_project(sm_project_id, dev_project_id, other_project_id)
    or public.is_linked_to_task(id, parent_id)
  );

create policy "Team create tasks" on public.tasks for insert to authenticated
  with check (
    created_by_team_member_id = public.current_team_member_id()
    and (
      public.is_task_manager()
      or (parent_id is null and public.works_on_task_project(sm_project_id, dev_project_id, other_project_id))
      or (parent_id is not null and public.can_see_task(parent_id))
    )
  );

create policy "Team update tasks" on public.tasks for update to authenticated
  using (
    public.is_task_manager()
    or public.manages_task_project(sm_project_id, dev_project_id, other_project_id)
    or created_by_team_member_id = public.current_team_member_id()
    or public.is_task_assignee(id)
  )
  with check (public.current_team_member_id() is not null);

create policy "Team delete tasks" on public.tasks for delete to authenticated
  using (
    public.is_task_manager()
    or public.manages_task_project(sm_project_id, dev_project_id, other_project_id)
    or (created_by_team_member_id = public.current_team_member_id() and status = 'todo')
  );

drop policy if exists "Team manage task assignees" on public.task_assignees;
create policy "Team read task assignees" on public.task_assignees for select to authenticated
  using (public.can_see_task(task_id));
create policy "Team write task assignees" on public.task_assignees for all to authenticated
  using (public.can_manage_task_people(task_id))
  with check (public.can_manage_task_people(task_id));

drop policy if exists "Team manage task followers" on public.task_followers;
create policy "Team read task followers" on public.task_followers for select to authenticated
  using (public.can_see_task(task_id));
create policy "Team write task followers" on public.task_followers for all to authenticated
  using (public.can_manage_task_people(task_id))
  with check (public.can_manage_task_people(task_id));

drop policy if exists "Team manage task messages" on public.task_messages;
create policy "Team read task messages" on public.task_messages for select to authenticated
  using (public.can_see_task(task_id));
create policy "Team post task messages" on public.task_messages for insert to authenticated
  with check (author_team_member_id = public.current_team_member_id() and public.can_see_task(task_id));
create policy "Team update task messages" on public.task_messages for update to authenticated
  using (author_team_member_id = public.current_team_member_id() or public.is_task_manager())
  with check (public.current_team_member_id() is not null);
create policy "Team delete task messages" on public.task_messages for delete to authenticated
  using (author_team_member_id = public.current_team_member_id() or public.is_task_manager());

drop policy if exists "Team read task activity" on public.task_activity;
create policy "Team read task activity" on public.task_activity for select to authenticated
  using (public.can_see_task(task_id));

-- Status and review fields change only through task_transition (which runs as the owner,
-- not as "authenticated"). Manager level is exempt: they may run every action anyway.
create or replace function public.guard_task_workflow()
returns trigger language plpgsql set search_path = public as $$
begin
  if current_user = 'authenticated' and not public.is_task_manager() and (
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

create trigger guard_task_workflow
  before update on public.tasks
  for each row
  execute function public.guard_task_workflow();

-- A project move must reach subtasks the editor cannot update directly.
alter function public.move_child_tasks() security definer;
