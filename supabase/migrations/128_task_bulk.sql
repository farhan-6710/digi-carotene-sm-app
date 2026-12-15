-- Migration 128: bulk task changes (docs/product/task-management.md, Phase 11).
-- task_bulk changes many tasks in one call and returns one result per task:
--   [{ task_id, ok, error, previous }]. `previous` holds the old values, so the app can undo.
-- It runs as the caller (security invoker): row level security and the task_assignees
-- helper decide, task by task, exactly as for a single edit. A task that is refused
-- reports an error and the others still go through (each task is its own savepoint).
-- Status changes call task_transition, so its rules, notes, notifications and activity stay in one place.
-- Actions: status, priority, due, reviewer, project, assignee, restore (undo, per-task old values).
-- Delete is not here: it stays the existing admin-only delete.

create or replace function public.task_bulk(
  p_task_ids uuid[],
  p_action text,
  p_payload jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_id uuid;
  v_task public.tasks%rowtype;
  v_old jsonb;
  v_new jsonb;
  v_rows int;
  v_results jsonb := '[]'::jsonb;
  v_person uuid;
  v_kind text := p_payload->>'kind';
begin
  if public.current_team_member_id() is null then
    raise exception 'Only team members can update tasks.';
  end if;
  if p_action not in ('status', 'priority', 'due', 'reviewer', 'project', 'assignee', 'restore') then
    raise exception 'Unknown action.';
  end if;
  if coalesce(cardinality(p_task_ids), 0) = 0 or cardinality(p_task_ids) > 200 then
    raise exception 'Select between 1 and 200 tasks.';
  end if;
  if p_action = 'priority' and coalesce(p_payload->>'priority', '') not in ('low', 'medium', 'high') then
    raise exception 'Pick a priority.';
  end if;
  if p_action = 'project' and (coalesce(v_kind, '') not in ('sm', 'dev', 'other') or p_payload->>'project_id' is null) then
    raise exception 'Pick a project.';
  end if;
  if p_action = 'assignee' and (p_payload->>'team_member_id' is null or coalesce(p_payload->>'mode', '') not in ('replace', 'add')) then
    raise exception 'Pick a person and replace or add.';
  end if;

  foreach v_id in array p_task_ids loop
    begin
      select * into v_task from public.tasks where id = v_id and deleted_at is null;
      if not found then
        raise exception 'Task not found.';
      end if;
      v_old := null;
      v_new := case when p_action = 'restore' then p_payload->(v_id::text) else p_payload end;
      if v_new is null then
        raise exception 'Nothing to restore.';
      end if;

      if p_action = 'status' then
        perform public.task_transition(
          v_id, p_payload->>'action', p_payload->>'note', nullif(p_payload->>'reviewer_id', '')::uuid, null);
      end if;

      if p_action = 'priority' or (p_action = 'restore' and v_new ? 'priority') then
        v_old := jsonb_build_object('priority', v_task.priority);
        update public.tasks set priority = v_new->>'priority' where id = v_id;
        get diagnostics v_rows = row_count;
        if v_rows = 0 then raise exception 'Not allowed.'; end if;
      end if;

      if p_action = 'due' or (p_action = 'restore' and v_new ? 'due_at') then
        v_old := coalesce(v_old, '{}'::jsonb) || jsonb_build_object('due_at', v_task.due_at, 'due_has_time', v_task.due_has_time);
        if p_action = 'due' and v_task.status in ('done', 'cancelled') then
          raise exception 'This task is closed.';
        end if;
        if p_action = 'due' and v_new ? 'shift_days' then
          if v_task.due_at is null then
            raise exception 'This task has no due date to shift.';
          end if;
          update public.tasks set due_at = due_at + make_interval(days => (v_new->>'shift_days')::int)
          where id = v_id;
        else
          update public.tasks
          set due_at = (v_new->>'due_at')::timestamptz,
              due_has_time = coalesce((v_new->>'due_has_time')::boolean, false)
          where id = v_id;
        end if;
        get diagnostics v_rows = row_count;
        if v_rows = 0 then raise exception 'Not allowed.'; end if;
      end if;

      if p_action = 'reviewer' or (p_action = 'restore' and v_new ? 'reviewer_id') then
        v_old := coalesce(v_old, '{}'::jsonb) || jsonb_build_object('reviewer_id', v_task.reviewer_id);
        update public.tasks set reviewer_id = nullif(v_new->>'reviewer_id', '')::uuid where id = v_id;
        get diagnostics v_rows = row_count;
        if v_rows = 0 then raise exception 'Not allowed.'; end if;
      end if;

      if p_action = 'project' or (p_action = 'restore' and v_new ? 'sm_project_id') then
        if v_task.parent_id is not null or v_task.workspace = 'internal' then
          raise exception 'Subtasks and internal tasks have no project of their own.';
        end if;
        v_old := coalesce(v_old, '{}'::jsonb) || jsonb_build_object(
          'sm_project_id', v_task.sm_project_id, 'dev_project_id', v_task.dev_project_id,
          'other_project_id', v_task.other_project_id);
        if p_action = 'project' then
          v_new := jsonb_build_object(
            'sm_project_id', case when v_kind = 'sm' then p_payload->>'project_id' end,
            'dev_project_id', case when v_kind = 'dev' then p_payload->>'project_id' end,
            'other_project_id', case when v_kind = 'other' then p_payload->>'project_id' end);
        end if;
        update public.tasks
        set sm_project_id = (v_new->>'sm_project_id')::uuid,
            dev_project_id = (v_new->>'dev_project_id')::uuid,
            other_project_id = (v_new->>'other_project_id')::uuid
        where id = v_id;
        get diagnostics v_rows = row_count;
        if v_rows = 0 then raise exception 'Not allowed.'; end if;
      end if;

      if p_action = 'assignee' or (p_action = 'restore' and v_new ? 'team_member_ids') then
        if not public.can_manage_task_people(v_id) then
          raise exception 'Not allowed.';
        end if;
        v_old := coalesce(v_old, '{}'::jsonb) || jsonb_build_object('team_member_ids', (
          select coalesce(jsonb_agg(team_member_id), '[]'::jsonb) from public.task_assignees
          where task_id = v_id and team_member_id is not null));
        if p_action = 'restore' or p_payload->>'mode' = 'replace' then
          delete from public.task_assignees where task_id = v_id and team_member_id is not null;
        end if;
        for v_person in
          select value::uuid from jsonb_array_elements_text(
            case when p_action = 'restore' then v_new->'team_member_ids'
                 else jsonb_build_array(p_payload->>'team_member_id') end)
        loop
          insert into public.task_assignees (task_id, team_member_id)
          select v_id, v_person
          where not exists (
            select 1 from public.task_assignees where task_id = v_id and team_member_id = v_person);
          delete from public.task_followers where task_id = v_id and team_member_id = v_person;
        end loop;
        update public.tasks set assigned_to_team_member_id = (
          select team_member_id from public.task_assignees
          where task_id = v_id and team_member_id is not null order by created_at, id limit 1)
        where id = v_id;
      end if;

      v_results := v_results || jsonb_build_object(
        'task_id', v_id, 'ok', true, 'error', null, 'previous', case when p_action = 'restore' then null else v_old end);
    exception when others then
      v_results := v_results || jsonb_build_object('task_id', v_id, 'ok', false, 'error', sqlerrm, 'previous', null);
    end;
  end loop;

  return v_results;
end;
$$;

revoke execute on function public.task_bulk(uuid[], text, jsonb) from public, anon;
grant execute on function public.task_bulk(uuid[], text, jsonb) to authenticated;
