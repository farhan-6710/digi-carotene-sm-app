-- Migration 116: subtasks become child tasks, task tags become followers
-- (docs/product/task-management.md, Phase 2c).
-- Subtasks keep their ids, so links and notifications still work.
-- The old subtasks and task_tags tables stay until the Phase 12 cleanup.

do $$
begin
  if exists (select 1 from public.subtasks where created_by_team_member_id is null) then
    raise exception 'A client-raised subtask exists; tasks need a team creator.';
  end if;
end;
$$;

-- A child task always sits on its parent's project.
create or replace function public.inherit_task_project()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  select p.sm_project_id, p.dev_project_id, p.other_project_id, p.workspace
  into new.sm_project_id, new.dev_project_id, new.other_project_id, new.workspace
  from public.tasks p
  where p.id = new.parent_id;

  return new;
end;
$$;

create trigger inherit_task_project
  before insert on public.tasks
  for each row
  when (new.parent_id is not null)
  execute function public.inherit_task_project();

create or replace function public.move_child_tasks()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  update public.tasks
  set sm_project_id = new.sm_project_id,
      dev_project_id = new.dev_project_id,
      other_project_id = new.other_project_id,
      workspace = new.workspace
  where parent_id = new.id;

  return new;
end;
$$;

create trigger move_child_tasks
  after update of sm_project_id, dev_project_id, other_project_id, workspace on public.tasks
  for each row
  when (
    (old.sm_project_id, old.dev_project_id, old.other_project_id, old.workspace)
      is distinct from
    (new.sm_project_id, new.dev_project_id, new.other_project_id, new.workspace)
  )
  execute function public.move_child_tasks();

insert into public.tasks (
  id, parent_id, title, description, created_by_team_member_id, assigned_to_team_member_id,
  priority, status, due_at, due_has_time, completed_at, created_at, updated_at
)
select
  s.id, s.parent_task_id, s.title, nullif(s.description, ''),
  s.created_by_team_member_id, s.assigned_to_team_member_id,
  s.priority, s.status,
  (s.eta_date + s.eta_time) at time zone 'Asia/Kolkata', s.eta_time <> time '19:00',
  case when s.status = 'done' then s.updated_at end,
  s.created_at, s.updated_at
from public.subtasks s
order by s.created_at;

insert into public.task_assignees (task_id, team_member_id, client_id, created_at)
select a.subtask_id, a.team_member_id, a.client_id, a.created_at
from public.subtask_assignees a;

-- Old subtasks that only have the legacy single-assignee column.
insert into public.task_assignees (task_id, team_member_id, created_at)
select s.id, s.assigned_to_team_member_id, s.created_at
from public.subtasks s
where s.assigned_to_team_member_id is not null
  and not exists (select 1 from public.subtask_assignees a where a.subtask_id = s.id);

insert into public.task_followers (task_id, team_member_id, created_at)
select task_id, team_member_id, created_at
from public.task_tags
on conflict do nothing;

create policy "Portal users read accessible task followers"
  on public.task_followers for select to authenticated
  using (public.client_can_access_task(task_id));

-- Clients view subtasks only.
drop policy if exists "Portal users insert own subtasks" on public.subtasks;
drop policy if exists "Portal users update own subtasks" on public.subtasks;
drop policy if exists "Portal users delete own raised subtasks" on public.subtasks;
drop policy if exists "Portal users manage assignees on raised subtasks" on public.subtask_assignees;
