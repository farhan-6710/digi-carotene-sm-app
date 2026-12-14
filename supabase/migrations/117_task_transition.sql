-- Migration 117: task lifecycle actions (docs/product/task-management.md, Phase 3a).
-- Adds one function; nothing existing changes, so the current app keeps working.
-- Mirrors src/features/tasks-management/constants/taskTransitions.ts.

create or replace function public.task_transition(
  p_task_id uuid,
  p_action text,
  p_note text default null,
  p_reviewer_id uuid default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.current_team_member_id();
  v_task public.tasks%rowtype;
  v_note text := nullif(btrim(p_note), '');
  v_reviewer uuid;
  v_project_manager uuid;
  v_is_manager boolean;
  v_allowed boolean;
  v_from text[];
  v_to text;
  v_recipients uuid[];
begin
  if v_actor is null then
    raise exception 'Only team members can update a task.';
  end if;

  select * into v_task from public.tasks where id = p_task_id and deleted_at is null for update;
  if not found then
    raise exception 'Task not found.';
  end if;

  select coalesce(
    (select manager_id from public.sm_projects where id = v_task.sm_project_id),
    (select manager_id from public.dev_projects where id = v_task.dev_project_id),
    (select manager_id from public.other_projects where id = v_task.other_project_id)
  ) into v_project_manager;

  v_is_manager := coalesce(public.current_team_role() in ('admin', 'manager'), false)
    or coalesce(v_project_manager = v_actor, false);
  v_reviewer := coalesce(p_reviewer_id, v_task.reviewer_id);

  select r.from_statuses, r.to_status,
    v_is_manager or case r.who
      when 'reviewer' then coalesce(v_task.reviewer_id = v_actor, false)
      when 'raiser' then coalesce(v_task.created_by_team_member_id = v_actor, false)
      else exists (
        select 1 from public.task_assignees a
        where a.task_id = p_task_id and a.team_member_id = v_actor
      )
    end
  into v_from, v_to, v_allowed
  from (values
    ('start', array['todo'], 'in_progress', 'assignee'),
    ('send_for_review', array['in_progress'], 'in_review', 'assignee'),
    ('approve', array['in_review'], 'done', 'reviewer'),
    ('request_changes', array['in_review'], 'in_progress', 'reviewer'),
    ('complete', array['todo', 'in_progress'], 'done', 'assignee'),
    ('resume', array['blocked', 'waiting_on_client'], 'in_progress', 'assignee'),
    ('wait_on_client', array['todo', 'in_progress'], 'waiting_on_client', 'assignee'),
    ('block', array['todo', 'in_progress', 'in_review'], 'blocked', 'assignee'),
    ('reopen', array['done'], 'in_progress', 'raiser'),
    ('cancel', array['todo', 'in_progress', 'in_review', 'waiting_on_client', 'blocked'], 'cancelled', 'raiser')
  ) as r (action, from_statuses, to_status, who)
  where r.action = p_action;

  if not found then
    raise exception 'Unknown action.';
  end if;
  if not v_task.status = any (v_from) then
    raise exception 'This action is not possible now. Refresh and try again.';
  end if;
  if not v_allowed then
    raise exception 'You are not allowed to do this on this task.';
  end if;
  if p_action = 'complete' and v_task.reviewer_id is not null and not v_is_manager then
    raise exception 'This task has a reviewer: send it for review.';
  end if;
  if p_action = 'send_for_review' and v_reviewer is null then
    raise exception 'Pick a reviewer first.';
  end if;
  if p_action in ('request_changes', 'wait_on_client', 'block', 'reopen', 'cancel') and v_note is null then
    raise exception 'A reason is required.';
  end if;

  update public.tasks
  set status = v_to,
      reviewer_id = case when p_action = 'send_for_review' then v_reviewer else reviewer_id end,
      blocked_reason = case when p_action = 'block' then v_note end,
      waiting_note = case when p_action = 'wait_on_client' then v_note end,
      started_at = case when v_to = 'in_progress' then coalesce(started_at, now()) else started_at end,
      cancelled_at = case when p_action = 'cancel' then now() else cancelled_at end,
      reopened_count = reopened_count + case when p_action = 'reopen' then 1 else 0 end
  where id = p_task_id;

  insert into public.task_activity (task_id, actor_id, action, field, old_value, new_value)
  values (p_task_id, v_actor, p_action, 'status', v_task.status, v_to);
  if v_note is not null then
    insert into public.task_activity (task_id, actor_id, action, field, new_value)
    values (p_task_id, v_actor, p_action, 'note', v_note);
  end if;

  if p_action = 'request_changes' then
    insert into public.task_messages (task_id, author_team_member_id, body)
    values (coalesce(v_task.parent_id, v_task.id), v_actor, v_note);
  end if;

  v_recipients := case p_action
    when 'send_for_review' then array[v_reviewer]
    when 'block' then array[v_project_manager]
    when 'request_changes' then array(
      select team_member_id from public.task_assignees
      where task_id = p_task_id and team_member_id is not null
    )
  end;

  -- A subtask notification opens its parent task.
  insert into public.notifications (recipient_team_member_id, notification_type, title, message, related_id)
  select person, 'task',
    case p_action
      when 'send_for_review' then 'Review requested'
      when 'block' then 'Task blocked'
      else 'Changes requested'
    end,
    '"' || v_task.title || '"' || coalesce(': ' || v_note, ''),
    coalesce(v_task.parent_id, v_task.id)
  from unnest(v_recipients) as person
  where person is not null and person <> v_actor;
end;
$$;

revoke execute on function public.task_transition(uuid, text, text, uuid) from public, anon;
grant execute on function public.task_transition(uuid, text, text, uuid) to authenticated;
