-- Run once on the live database, after the new code is live: removes the old notifications, the project chat and the
-- files of tasks. The same changes are already in 001 to 004, so a fresh database does not need this file.
-- It deletes the rows of these three tables for good. All or nothing: an error changes nothing.

begin;

-- The three functions that wrote notifications, now without them

create or replace function public.dc_task_transition(p_task_id uuid, p_action text, p_note text default null, p_reviewer_id uuid default null, p_override text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.dc_current_team_member_id();
  v_task public.dc_tasks%rowtype;
  v_note text := nullif(btrim(p_note), '');
  v_reviewer uuid;
  v_project_manager uuid;
  v_is_manager boolean;
  v_allowed boolean;
  v_from text[];
  v_to text;
  v_role text := public.dc_current_team_role();
  v_blockers text;
  v_subtasks text;
begin
  if v_actor is null then
    raise exception 'Only team members can update a task.';
  end if;

  select * into v_task from public.dc_tasks where id = p_task_id for update;
  if not found then
    raise exception 'Task not found.';
  end if;

  select coalesce(
    (select manager_id from public.dc_sm_projects where id = v_task.sm_project_id),
    (select manager_id from public.dc_dev_projects where id = v_task.dev_project_id),
    (select manager_id from public.dc_other_projects where id = v_task.other_project_id)
  ) into v_project_manager;

  v_is_manager := coalesce(public.dc_current_team_role() in ('admin', 'manager'), false)
    or coalesce(v_project_manager = v_actor, false);
  v_reviewer := coalesce(p_reviewer_id, v_task.reviewer_id);

  select r.from_statuses, r.to_status,
    v_is_manager or case r.who
      when 'reviewer' then coalesce(v_task.reviewer_id = v_actor, false)
      when 'raiser' then coalesce(v_task.created_by_team_member_id = v_actor, false)
      else exists (
        select 1 from public.dc_task_assignees a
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
  if p_action in ('complete', 'approve') then
    if p_override is not null and p_override not in ('complete_anyway', 'leave_open') then
      raise exception 'Unknown override.';
    end if;
    if p_override = 'complete_anyway' and coalesce(v_role not in ('admin', 'manager'), true) then
      raise exception 'Only a manager or admin can complete with open items.';
    end if;
    if p_override = 'leave_open' and coalesce(v_role <> 'admin', true) then
      raise exception 'Only an admin can leave subtasks open.';
    end if;

    select string_agg(t.key, ', ' order by t.key) into v_blockers
    from public.dc_task_dependencies d
    join public.dc_tasks t on t.id = d.depends_on_id
    where d.task_id = p_task_id and t.status not in ('done', 'cancelled');
    select string_agg(t.key, ', ' order by t.key) into v_subtasks
    from public.dc_tasks t
    where t.parent_id = p_task_id and t.status not in ('done', 'cancelled');

    if p_override in ('complete_anyway', 'leave_open') then
      v_subtasks := null;
    end if;
    if p_override = 'complete_anyway' then
      v_blockers := null;
    end if;

    if v_blockers is not null or v_subtasks is not null then
      raise exception '%', 'Cannot complete ' || coalesce(v_task.key, 'this task') || ' yet.'
        || coalesce(' Open blockers: ' || v_blockers || '.', '')
        || coalesce(' Open subtasks: ' || v_subtasks || '.', '')
        using detail = trim('open_items' || case when v_blockers is not null then ' blockers' else '' end
          || case when v_subtasks is not null then ' subtasks' else '' end);
    end if;
  end if;
  if p_action = 'send_for_review' and v_reviewer is null then
    raise exception 'Pick a reviewer first.';
  end if;
  if p_action in ('request_changes', 'wait_on_client', 'block', 'reopen', 'cancel') and v_note is null then
    raise exception 'A reason is required.';
  end if;

  update public.dc_tasks
  set status = v_to,
      reviewer_id = case when p_action = 'send_for_review' then v_reviewer else reviewer_id end,
      blocked_reason = case when p_action = 'block' then v_note end,
      waiting_note = case when p_action = 'wait_on_client' then v_note end,
      started_at = case when v_to = 'in_progress' then coalesce(started_at, now()) else started_at end,
      cancelled_at = case when p_action = 'cancel' then now() else cancelled_at end,
      reopened_count = reopened_count + case when p_action = 'reopen' then 1 else 0 end
  where id = p_task_id;

  insert into public.dc_task_activity (task_id, actor_id, action, field, old_value, new_value)
  values (p_task_id, v_actor, p_action, 'status', v_task.status, v_to);
  if v_note is not null then
    insert into public.dc_task_activity (task_id, actor_id, action, field, new_value)
    values (p_task_id, v_actor, p_action, 'note', v_note);
  end if;
  if p_override is not null and p_action in ('complete', 'approve') then
    insert into public.dc_task_activity (task_id, actor_id, action, field, new_value)
    values (p_task_id, v_actor, p_action, 'override', p_override);
  end if;

  if p_action = 'request_changes' then
    insert into public.dc_task_comments (task_id, author_team_member_id, body)
    values (coalesce(v_task.parent_id, v_task.id), v_actor, v_note);
  end if;
end;
$$;

create or replace function public.dc_crm_bulk_update_leads(p_ids uuid[], p_action text, p_value text default null, p_lost_reason text default null)
returns integer
language plpgsql
set search_path = public
as $$
declare
  v_count integer := 0;
  v_actor uuid := public.dc_current_team_member_id();
begin
  if not public.dc_is_crm_user() then
    raise exception 'No CRM access.';
  end if;

  if p_action = 'stage' then
    update public.dc_leads
    set stage = p_value,
        lost_reason = case when p_value in ('lost', 'junk') then coalesce(p_lost_reason, lost_reason) else lost_reason end
    where id = any(p_ids)
      and deleted_at is null
      and stage is distinct from p_value
      and not (stage = 'won' and converted_client_id is not null)
      and (p_value not in ('proposal_sent', 'negotiation', 'won') or expected_value_monthly is not null);
    get diagnostics v_count = row_count;

  elsif p_action = 'owner' then
    if not public.dc_is_crm_manager() then
      raise exception 'Only admins and sales managers can reassign leads.';
    end if;
    update public.dc_leads set owner_id = p_value::uuid
    where id = any(p_ids) and deleted_at is null and owner_id is distinct from p_value::uuid;
    get diagnostics v_count = row_count;

  elsif p_action = 'tag' then
    update public.dc_leads
    set tags = array_append(tags, trim(p_value))
    where id = any(p_ids) and deleted_at is null and not (trim(p_value) = any(tags));
    get diagnostics v_count = row_count;

  elsif p_action in ('delete', 'restore') then
    if not public.dc_is_crm_admin() then
      raise exception 'Only admins can delete or restore leads.';
    end if;
    update public.dc_leads
    set deleted_at = case when p_action = 'delete' then now() end,
        deleted_by = case when p_action = 'delete' then v_actor end
    where id = any(p_ids)
      and (case when p_action = 'delete' then deleted_at is null else deleted_at is not null end);
    get diagnostics v_count = row_count;

  else
    raise exception 'Unknown bulk action: %', p_action;
  end if;

  insert into public.dc_audit_log (entity_type, entity_id, field, old_value, new_value, actor_id)
  values ('lead_bulk', null, p_action, v_count || ' of ' || coalesce(array_length(p_ids, 1), 0), p_value, v_actor);

  return v_count;
end;
$$;

create or replace function public.dc_leads_after_write()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.dc_current_team_member_id();
begin
  if tg_op = 'DELETE' then
    perform public.dc_crm_audit('lead', old.id, 'purged', old.name, null);
    return old;
  end if;

  if tg_op = 'INSERT' or new.stage is distinct from old.stage then
    insert into public.dc_lead_stage_history (lead_id, from_stage, to_stage, changed_by)
    values (new.id, case when tg_op = 'UPDATE' then old.stage end, new.stage, v_actor);
  end if;

  if tg_op = 'INSERT' then
    perform public.dc_crm_audit('lead', new.id, 'created', null, new.name);
  else
    if new.stage is distinct from old.stage then
      perform public.dc_crm_audit('lead', new.id, 'stage', old.stage, new.stage);
    end if;
    if new.owner_id is distinct from old.owner_id then
      perform public.dc_crm_audit('lead', new.id, 'owner', old.owner_id::text, new.owner_id::text);
    end if;
    if new.source is distinct from old.source then
      perform public.dc_crm_audit('lead', new.id, 'source', old.source, new.source);
    end if;
    if new.expected_value_monthly is distinct from old.expected_value_monthly then
      perform public.dc_crm_audit('lead', new.id, 'expected_value_monthly',
        old.expected_value_monthly::text, new.expected_value_monthly::text);
    end if;
    if new.deal_type is distinct from old.deal_type then
      perform public.dc_crm_audit('lead', new.id, 'deal_type', old.deal_type, new.deal_type);
    end if;
    if new.website is distinct from old.website then
      perform public.dc_crm_audit('lead', new.id, 'website', old.website, new.website);
    end if;
    if new.phone is distinct from old.phone then
      perform public.dc_crm_audit('lead', new.id, 'phone', old.phone, new.phone);
    end if;
    if new.email is distinct from old.email then
      perform public.dc_crm_audit('lead', new.id, 'email', old.email, new.email);
    end if;
    if new.deleted_at is distinct from old.deleted_at then
      perform public.dc_crm_audit('lead', new.id,
        case when new.deleted_at is null then 'restored' else 'deleted' end, null, new.name);
    end if;
  end if;

  return new;
end;
$$;

-- Who could open the files of a task
drop policy "dc Portal users read task files" on storage.objects;
drop policy "dc Team read task files" on storage.objects;
drop policy "dc Team add task files" on storage.objects;
drop function public.dc_task_file_task_id(text);

-- The tables, with their rules and indexes, and the switch for lead notifications
drop table public.dc_notifications;
drop table public.dc_project_messages;
drop table public.dc_task_attachments;
alter table public.dc_crm_user_preferences drop column new_lead_assigned;

commit;
