-- Migration 113: task management foundation (docs/product/task-management.md, Phase 1).
-- Additive only: new columns, wider status/priority checks, followers, activity.
-- No data changes. The current app keeps working.

-- Keys DC-1, DC-2, ... are filled and given a default in the data migration (Phase 2).
create sequence public.task_key_seq;

alter table public.tasks
  add column key text unique,
  add column parent_id uuid references public.tasks (id) on delete cascade,
  add column workspace text not null default 'client'
    check (workspace in ('client', 'internal')),
  add column type text not null default 'other'
    check (type in (
      'design', 'video_edit', 'copy', 'ads', 'posting',
      'report', 'meeting', 'admin', 'other'
    )),
  add column reviewer_id uuid references public.team_members (id) on delete set null,
  add column start_date date,
  add column due_at timestamptz,
  add column due_has_time boolean not null default true,
  add column estimate_minutes integer check (estimate_minutes >= 0),
  add column labels text[] not null default '{}',
  add column blocked_reason text,
  add column waiting_note text,
  -- Clients see every task today, so this starts true (decision D10).
  add column client_visible boolean not null default true,
  add column sort_order double precision not null default 0,
  add column started_at timestamptz,
  add column completed_at timestamptz,
  add column cancelled_at timestamptz,
  add column reopened_count integer not null default 0,
  add column version integer not null default 1,
  add column deleted_at timestamptz;

create index tasks_parent_id_idx on public.tasks (parent_id);
create index tasks_status_due_at_idx on public.tasks (status, due_at);

-- Old and new values are both allowed until the data migration.
alter table public.tasks
  drop constraint if exists tasks_status_check,
  add constraint tasks_status_check check (status in (
    'pending', 'in_progress', 'completed',
    'todo', 'in_review', 'waiting_on_client', 'blocked', 'done', 'cancelled'
  )),
  drop constraint if exists tasks_priority_check,
  add constraint tasks_priority_check check (
    priority in ('low', 'medium', 'high', 'urgent')
  );

-- Client work has exactly one project; internal work has none.
alter table public.tasks
  drop constraint if exists tasks_project_xor,
  add constraint tasks_project_xor check (
    num_nonnulls(sm_project_id, dev_project_id, other_project_id)
      = case workspace when 'internal' then 0 else 1 end
  );

create table public.task_followers (
  task_id uuid not null references public.tasks (id) on delete cascade,
  team_member_id uuid not null references public.team_members (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (task_id, team_member_id)
);

create index task_followers_member_id_idx on public.task_followers (team_member_id);

alter table public.task_followers enable row level security;
create policy "Team manage task followers"
  on public.task_followers for all to authenticated
  using (public.is_team_profile())
  with check (public.is_team_profile());

create table public.task_activity (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks (id) on delete cascade,
  actor_id uuid references public.team_members (id) on delete set null,
  action text not null,
  field text,
  old_value text,
  new_value text,
  created_at timestamptz not null default now()
);

create index task_activity_task_created_idx on public.task_activity (task_id, created_at);

-- Read only for the app: rows come from the trigger below (and later the RPCs).
alter table public.task_activity enable row level security;
create policy "Team read task activity"
  on public.task_activity for select to authenticated
  using (public.is_team_profile());

create or replace function public.log_task_field_changes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.current_team_member_id();
begin
  -- Skip changes made by migrations and scheduled jobs.
  if v_actor is null then
    return new;
  end if;

  insert into public.task_activity (task_id, actor_id, action, field, old_value, new_value)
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

create trigger log_task_field_changes
  after update of title, priority, due_at, reviewer_id on public.tasks
  for each row
  execute function public.log_task_field_changes();
