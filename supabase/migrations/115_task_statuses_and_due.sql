-- Migration 115: task statuses and due_at (docs/product/task-management.md, Phase 2b).
-- pending -> todo (in_progress when an assignee wrote in the task chat), completed -> done,
-- on tasks and subtasks. Tasks now keep their due date in due_at only.
--
-- The previous app cannot write after this: apply it and deploy together.

drop trigger sync_task_legacy_fields on public.tasks;
drop function public.sync_task_legacy_fields();

alter table public.tasks drop constraint tasks_status_check;
alter table public.subtasks drop constraint subtasks_status_check;

-- A status rename is not an edit: keep updated_at.
alter table public.tasks disable trigger set_tasks_updated_at;

update public.tasks t
set status = 'in_progress'
where t.status = 'pending'
  and exists (
    select 1
    from public.task_messages m
    join public.task_assignees a
      on a.task_id = m.task_id and a.team_member_id = m.author_team_member_id
    where m.task_id = t.id
  );

update public.tasks set status = 'todo' where status = 'pending';
update public.tasks set status = 'done' where status = 'completed';

alter table public.tasks enable trigger set_tasks_updated_at;

update public.subtasks set status = 'todo' where status = 'pending';
update public.subtasks set status = 'done' where status = 'completed';

alter table public.tasks
  alter column status set default 'todo',
  add constraint tasks_status_check check (status in (
    'todo', 'in_progress', 'in_review', 'waiting_on_client', 'blocked', 'done', 'cancelled'
  ));

alter table public.subtasks
  alter column status set default 'todo',
  add constraint subtasks_status_check check (status in ('todo', 'in_progress', 'done'));

-- No longer written. Dropped in the Phase 12 cleanup.
alter table public.tasks
  alter column eta_date drop not null,
  alter column eta_time drop not null;

-- completed_at follows the status until the Phase 3 transition RPC sets it.
create or replace function public.set_task_completed_at()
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

create trigger set_task_completed_at
  before insert or update of status on public.tasks
  for each row
  execute function public.set_task_completed_at();
