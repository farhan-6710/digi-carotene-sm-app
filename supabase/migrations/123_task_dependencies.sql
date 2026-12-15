-- Migration 123: task dependencies (docs/product/task-management.md, Phase 8b).
-- task_id is blocked by depends_on_id (finish-to-start). Additive only.
-- Read follows task access. Write follows who may edit the blocked task (same people as the checklist, 122).
-- Adding goes through task_add_dependency, which rejects loops. Removing is a plain delete.

create table public.task_dependencies (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks (id) on delete cascade,
  depends_on_id uuid not null references public.tasks (id) on delete cascade,
  created_at timestamptz not null default now(),
  created_by uuid references public.team_members (id) on delete set null,
  unique (task_id, depends_on_id),
  check (task_id <> depends_on_id)
);

create index task_dependencies_task_idx on public.task_dependencies (task_id);
create index task_dependencies_depends_on_idx on public.task_dependencies (depends_on_id);

alter table public.task_dependencies enable row level security;

create policy "Team read task dependencies" on public.task_dependencies for select to authenticated
  using (public.can_see_task(task_id));

create policy "Portal users read accessible task dependencies" on public.task_dependencies for select to authenticated
  using (public.client_can_access_task(task_id));

-- Inserts only go through the RPC (it checks loops). Update is not needed.
create policy "Team delete task dependencies" on public.task_dependencies for delete to authenticated
  using (public.can_edit_task_checklist(task_id));

create or replace function public.task_add_dependency(p_task_id uuid, p_depends_on_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_path uuid[];
  v_loop text;
begin
  if p_task_id = p_depends_on_id then
    raise exception 'A task cannot block itself.';
  end if;
  if not public.can_edit_task_checklist(p_task_id) then
    raise exception 'You cannot change this task.';
  end if;
  if not public.can_see_task(p_depends_on_id) then
    raise exception 'Task not found.';
  end if;
  if exists (select 1 from public.task_dependencies where task_id = p_task_id and depends_on_id = p_depends_on_id) then
    raise exception 'That dependency already exists.';
  end if;

  -- Walk what p_depends_on_id is itself blocked by. Reaching p_task_id means a loop.
  with recursive walk(node, path) as (
    select p_depends_on_id, array[p_task_id, p_depends_on_id]
    union all
    select d.depends_on_id, w.path || d.depends_on_id
    from walk w
    join public.task_dependencies d on d.task_id = w.node
    where w.node <> p_task_id and not d.depends_on_id = any (w.path[2:]) and cardinality(w.path) < 50
  )
  select path into v_path from walk where node = p_task_id limit 1;

  if v_path is not null then
    select string_agg(t.key, ' -> ' order by u.ord) into v_loop
    from unnest(v_path) with ordinality as u(id, ord)
    join public.tasks t on t.id = u.id;
    raise exception 'Would create a loop: %', v_loop;
  end if;

  insert into public.task_dependencies (task_id, depends_on_id, created_by)
  values (p_task_id, p_depends_on_id, public.current_team_member_id());
end;
$$;

revoke all on function public.task_add_dependency(uuid, uuid) from public, anon;
grant execute on function public.task_add_dependency(uuid, uuid) to authenticated;
