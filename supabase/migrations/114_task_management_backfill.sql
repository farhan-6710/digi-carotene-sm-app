-- Migration 114: task management backfill (docs/product/task-management.md, Phase 2a).
-- Fills the new columns from the old ones. The current app keeps working unchanged.
--
-- Before applying, 33 tasks: 24 completed, 9 pending, 6 with no task_assignees row.
-- After: same counts, every task has key and due_at, 24 have completed_at.

-- The backfill must not move updated_at: completed_at is taken from it.
alter table public.tasks disable trigger set_tasks_updated_at;

-- Keys DC-1, DC-2, ... in order of creation.
with numbered as (
  select id, row_number() over (order by created_at, id) as n
  from public.tasks
)
update public.tasks t
set key = 'DC-' || numbered.n
from numbered
where numbered.id = t.id;

select setval('public.task_key_seq', (select count(*) + 1 from public.tasks), false);

-- ETA is entered in IST. 7:00 PM means "end of day", not a chosen time.
update public.tasks
set due_at = (eta_date + eta_time::time) at time zone 'Asia/Kolkata',
    due_has_time = eta_time::time <> time '19:00',
    completed_at = case when status = 'completed' then updated_at end;

alter table public.tasks enable trigger set_tasks_updated_at;

-- Old tasks that only have the legacy single-assignee column.
insert into public.task_assignees (task_id, team_member_id, created_at)
select t.id, t.assigned_to_team_member_id, t.created_at
from public.tasks t
where t.assigned_to_team_member_id is not null
  and not exists (select 1 from public.task_assignees a where a.task_id = t.id);

alter table public.tasks
  alter column key set default 'DC-' || nextval('public.task_key_seq'),
  alter column key set not null;

grant usage on sequence public.task_key_seq to authenticated, service_role;

-- Temporary: keeps the new columns in step while the app still writes the old ones.
-- Removed when the app writes due_at itself.
create or replace function public.sync_task_legacy_fields()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.due_at := (new.eta_date + new.eta_time::time) at time zone 'Asia/Kolkata';
  new.due_has_time := new.eta_time::time <> time '19:00';

  if new.status not in ('completed', 'done') then
    new.completed_at := null;
  elsif new.completed_at is null then
    new.completed_at := now();
  end if;

  return new;
end;
$$;

create trigger sync_task_legacy_fields
  before insert or update of eta_date, eta_time, status on public.tasks
  for each row
  execute function public.sync_task_legacy_fields();

alter table public.tasks alter column due_at set not null;

-- A column list would miss due_at when the sync trigger above changes it.
drop trigger log_task_field_changes on public.tasks;
create trigger log_task_field_changes
  after update on public.tasks
  for each row
  execute function public.log_task_field_changes();
