-- Migration 122: task checklist (docs/product/task-management.md, Phase 8a).
-- Items belong to one task. Read follows task access; write follows who may update the task.
-- Additive only.

-- Same people as the "Team update tasks" policy: manager level, project manager, raiser, assignee.
create or replace function public.can_edit_task_checklist(p_task_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.tasks t where t.id = p_task_id and (
    public.is_task_manager()
    or public.manages_task_project(t.sm_project_id, t.dev_project_id, t.other_project_id)
    or t.created_by_team_member_id = public.current_team_member_id()
    or public.is_task_assignee(t.id)
  ));
$$;

create table public.task_checklist_items (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 300),
  is_done boolean not null default false,
  sort_order double precision not null default 0,
  done_by uuid references public.team_members (id) on delete set null,
  done_at timestamptz,
  created_at timestamptz not null default now(),
  created_by uuid references public.team_members (id) on delete set null
);

create index task_checklist_items_task_idx on public.task_checklist_items (task_id, sort_order);

alter table public.task_checklist_items enable row level security;

create policy "Team read task checklist" on public.task_checklist_items for select to authenticated
  using (public.can_see_task(task_id));

create policy "Portal users read accessible task checklist" on public.task_checklist_items for select to authenticated
  using (public.client_can_access_task(task_id));

create policy "Team write task checklist" on public.task_checklist_items for all to authenticated
  using (public.can_edit_task_checklist(task_id))
  with check (public.can_edit_task_checklist(task_id));
