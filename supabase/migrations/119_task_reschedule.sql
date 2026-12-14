-- Migration 119: move a task's due date from My Tasks (docs/product/task-management.md, Phase 4b).
-- A reason is required for an overdue task and is kept in task_activity (team only).

create or replace function public.task_reschedule(
  p_task_id uuid,
  p_due_at timestamptz,
  p_due_has_time boolean,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_task public.tasks%rowtype;
  v_reason text := nullif(btrim(p_reason), '');
begin
  select * into v_task from public.tasks where id = p_task_id and deleted_at is null for update;
  if not found then
    raise exception 'Task not found.';
  end if;

  if public.current_team_member_id() is null or not coalesce(
    public.is_task_manager()
    or public.manages_task_project(v_task.sm_project_id, v_task.dev_project_id, v_task.other_project_id)
    or v_task.created_by_team_member_id = public.current_team_member_id()
    or public.is_task_assignee(p_task_id),
    false
  ) then
    raise exception 'You are not allowed to change this due date.';
  end if;
  if v_task.status in ('done', 'cancelled') then
    raise exception 'This task is closed. Refresh and try again.';
  end if;
  if v_task.due_at < now() and v_reason is null then
    raise exception 'A reason is required for an overdue task.';
  end if;

  -- The task_activity trigger records the old and new due date.
  update public.tasks set due_at = p_due_at, due_has_time = p_due_has_time where id = p_task_id;

  if v_reason is not null then
    insert into public.task_activity (task_id, actor_id, action, field, new_value)
    values (p_task_id, public.current_team_member_id(), 'reschedule', 'reason', v_reason);
  end if;
end;
$$;

revoke execute on function public.task_reschedule(uuid, timestamptz, boolean, text) from public, anon;
grant execute on function public.task_reschedule(uuid, timestamptz, boolean, text) to authenticated;
