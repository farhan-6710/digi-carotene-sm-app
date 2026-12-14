-- Migration 120: clients see only tasks marked client_visible
-- (docs/product/task-management.md, Phase 5b, decision D10).
-- Existing tasks stay visible; new ones are hidden until switched on.

alter table public.tasks alter column client_visible set default false;

-- Covers the portal policies on tasks, assignees, followers and messages.
create or replace function public.client_can_access_task(p_task_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.tasks t
    where t.id = p_task_id
      and t.client_visible
      and (
        exists (select 1 from public.sm_projects p
          where p.id = t.sm_project_id and p.client_id = public.current_profile_client_id())
        or exists (select 1 from public.dev_projects d
          where d.id = t.dev_project_id and d.client_id = public.current_profile_client_id())
        or exists (select 1 from public.other_projects o
          where o.id = t.other_project_id and o.client_id = public.current_profile_client_id())
      )
  );
$$;

-- A subtask follows its parent's visibility, like its project.
create or replace function public.inherit_task_project()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  select p.sm_project_id, p.dev_project_id, p.other_project_id, p.workspace, p.client_visible
  into new.sm_project_id, new.dev_project_id, new.other_project_id, new.workspace, new.client_visible
  from public.tasks p
  where p.id = new.parent_id;

  return new;
end;
$$;

create or replace function public.move_child_tasks()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.tasks
  set sm_project_id = new.sm_project_id,
      dev_project_id = new.dev_project_id,
      other_project_id = new.other_project_id,
      workspace = new.workspace,
      client_visible = new.client_visible
  where parent_id = new.id;

  return new;
end;
$$;

drop trigger if exists move_child_tasks on public.tasks;
create trigger move_child_tasks
  after update of sm_project_id, dev_project_id, other_project_id, workspace, client_visible on public.tasks
  for each row
  when (
    (old.sm_project_id, old.dev_project_id, old.other_project_id, old.workspace, old.client_visible)
      is distinct from
    (new.sm_project_id, new.dev_project_id, new.other_project_id, new.workspace, new.client_visible)
  )
  execute function public.move_child_tasks();

update public.tasks c
set client_visible = p.client_visible
from public.tasks p
where p.id = c.parent_id and c.client_visible is distinct from p.client_visible;
