-- Migration 107 — Sales CRM triggers (server-side rules from the spec).
-- Each trigger has one job:
--   leads_before_write   actor columns, owner auto-assign, stage rules, sales-exec limits
--   leads_after_write    stage history, audit log, "lead assigned" notification
--   clients_audit        audit log for clients
--   follow-ups           due_at in UTC, next_follow_up_at kept in sync on the lead
--   activities           author columns, completed_at, last_activity_at, first_contacted_at
-- Bulk RPCs set `crm.skip_notify = on` to send one summary notification instead.

create or replace function public.crm_audit(
  p_entity_type text, p_entity_id uuid, p_field text, p_old text, p_new text
)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.audit_log (entity_type, entity_id, field, old_value, new_value, actor_id)
  values (p_entity_type, p_entity_id, p_field, p_old, p_new, public.current_team_member_id());
$$;

-- First matching active rule by priority. Round-robin skips members on leave.
create or replace function public.crm_pick_owner(
  p_source text, p_campaign text, p_city text, p_services text[]
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.assignment_rules%rowtype;
  v_eligible uuid[];
  v_pick uuid;
begin
  for r in
    select * from public.assignment_rules where active order by priority, created_at
  loop
    continue when jsonb_array_length(coalesce(r.conditions -> 'sources', '[]')) > 0
      and not (r.conditions -> 'sources') ? coalesce(p_source, '');
    continue when coalesce(r.conditions ->> 'campaign', '') <> ''
      and coalesce(p_campaign, '') not ilike '%' || (r.conditions ->> 'campaign') || '%';
    continue when jsonb_array_length(coalesce(r.conditions -> 'cities', '[]')) > 0
      and not exists (
        select 1 from jsonb_array_elements_text(r.conditions -> 'cities') c
        where lower(c) = lower(coalesce(p_city, ''))
      );
    continue when jsonb_array_length(coalesce(r.conditions -> 'services', '[]')) > 0
      and not exists (
        select 1 from jsonb_array_elements_text(r.conditions -> 'services') s
        where s = any(coalesce(p_services, '{}'))
      );

    if r.strategy = 'fixed' then
      return r.member_ids[1];
    end if;

    select array_agg(m order by ord) into v_eligible
    from unnest(r.member_ids) with ordinality as u(m, ord)
    join public.team_members t on t.id = u.m and not t.on_leave;

    continue when coalesce(array_length(v_eligible, 1), 0) = 0;

    -- Lock the rule so two inserts never take the same turn.
    perform 1 from public.assignment_rules where id = r.id for update;
    select rr_pointer into r.rr_pointer from public.assignment_rules where id = r.id;
    v_pick := v_eligible[(r.rr_pointer % array_length(v_eligible, 1)) + 1];
    update public.assignment_rules set rr_pointer = rr_pointer + 1 where id = r.id;
    return v_pick;
  end loop;

  return null;
end;
$$;

create or replace function public.crm_fallback_owner()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select fallback_owner_id from public.crm_settings where id),
    (select id from public.team_members where team_role = 'admin' order by created_at limit 1)
  );
$$;

create or replace function public.leads_before_write()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_actor uuid := public.current_team_member_id();
  v_role text := public.current_team_role();
  v_stage_changed boolean := true;
begin
  if tg_op = 'UPDATE' then
    v_stage_changed := new.stage is distinct from old.stage;
  end if;
  new.updated_by := coalesce(v_actor, new.updated_by);

  if tg_op = 'INSERT' then
    new.created_by := coalesce(new.created_by, v_actor);
    new.stage_changed_at := now();
    if new.owner_id is null then
      new.owner_id := coalesce(
        public.crm_pick_owner(new.source, new.campaign, new.city, new.service_interest),
        public.crm_fallback_owner(),
        v_actor
      );
    end if;
  else
    if v_role = 'sales_executive' and new.owner_id is distinct from old.owner_id then
      raise exception 'Only admins and sales managers can reassign a lead.';
    end if;
    if coalesce(v_role, 'admin') <> 'admin'
      and new.deleted_at is distinct from old.deleted_at
      and coalesce(current_setting('crm.merging', true), '') <> 'on' then
      raise exception 'Only admins can delete or restore leads.';
    end if;
    if v_stage_changed then
      new.stage_changed_at := now();
      if old.stage = 'won' and old.converted_client_id is not null then
        raise exception 'A converted lead stays Won.';
      end if;
      if old.stage in ('lost', 'junk') and new.stage not in ('lost', 'junk') then
        new.lost_reason := null;
        new.lost_note := null;
      end if;
    end if;
  end if;

  if v_stage_changed then
    if new.stage in ('lost', 'junk') and new.lost_reason is null then
      raise exception 'A lost reason is required for Lost and Junk.';
    end if;
    if new.stage in ('proposal_sent', 'negotiation', 'won') and new.expected_value_monthly is null then
      raise exception 'Expected monthly value is required from Proposal Sent onward.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists leads_before_write on public.leads;
create trigger leads_before_write
  before insert or update on public.leads
  for each row execute function public.leads_before_write();

create or replace function public.leads_after_write()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := public.current_team_member_id();
  v_wants_notice boolean;
begin
  if tg_op = 'DELETE' then
    perform public.crm_audit('lead', old.id, 'purged', old.name, null);
    return old;
  end if;

  if tg_op = 'INSERT' or new.stage is distinct from old.stage then
    insert into public.lead_stage_history (lead_id, from_stage, to_stage, changed_by)
    values (new.id, case when tg_op = 'UPDATE' then old.stage end, new.stage, v_actor);
  end if;

  if tg_op = 'INSERT' then
    perform public.crm_audit('lead', new.id, 'created', null, new.name);
  else
    if new.stage is distinct from old.stage then
      perform public.crm_audit('lead', new.id, 'stage', old.stage, new.stage);
    end if;
    if new.owner_id is distinct from old.owner_id then
      perform public.crm_audit('lead', new.id, 'owner', old.owner_id::text, new.owner_id::text);
    end if;
    if new.source is distinct from old.source then
      perform public.crm_audit('lead', new.id, 'source', old.source, new.source);
    end if;
    if new.expected_value_monthly is distinct from old.expected_value_monthly then
      perform public.crm_audit('lead', new.id, 'expected_value_monthly',
        old.expected_value_monthly::text, new.expected_value_monthly::text);
    end if;
    if new.phone is distinct from old.phone then
      perform public.crm_audit('lead', new.id, 'phone', old.phone, new.phone);
    end if;
    if new.email is distinct from old.email then
      perform public.crm_audit('lead', new.id, 'email', old.email, new.email);
    end if;
    if new.deleted_at is distinct from old.deleted_at then
      perform public.crm_audit('lead', new.id,
        case when new.deleted_at is null then 'restored' else 'deleted' end, null, new.name);
    end if;
  end if;

  if (tg_op = 'INSERT' or new.owner_id is distinct from old.owner_id)
    and new.owner_id is distinct from v_actor
    and coalesce(current_setting('crm.skip_notify', true), '') <> 'on' then
    select coalesce(
      (select new_lead_assigned from public.crm_user_preferences where team_member_id = new.owner_id),
      true
    ) into v_wants_notice;
    if v_wants_notice then
      insert into public.notifications (recipient_team_member_id, notification_type, title, message, related_id)
      values (new.owner_id, 'lead_assigned', 'New lead assigned',
        'You''ve been assigned ' || new.name, new.id);
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists leads_after_write on public.leads;
create trigger leads_after_write
  after insert or update or delete on public.leads
  for each row execute function public.leads_after_write();

create or replace function public.clients_audit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    perform public.crm_audit('client', new.id, 'created', null, new.client_name);
  elsif tg_op = 'DELETE' then
    perform public.crm_audit('client', old.id, 'deleted', old.client_name, null);
    return old;
  else
    if new.account_owner_id is distinct from old.account_owner_id then
      perform public.crm_audit('client', new.id, 'owner', old.account_owner_id::text, new.account_owner_id::text);
    end if;
    if new.lifecycle is distinct from old.lifecycle then
      perform public.crm_audit('client', new.id, 'lifecycle', old.lifecycle, new.lifecycle);
    end if;
    if new.retainer_monthly is distinct from old.retainer_monthly then
      perform public.crm_audit('client', new.id, 'retainer_monthly',
        old.retainer_monthly::text, new.retainer_monthly::text);
    end if;
    if new.mobile_number is distinct from old.mobile_number then
      perform public.crm_audit('client', new.id, 'phone', old.mobile_number, new.mobile_number);
    end if;
    if new.email is distinct from old.email then
      perform public.crm_audit('client', new.id, 'email', old.email, new.email);
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists clients_audit on public.clients;
create trigger clients_audit
  after insert or update or delete on public.clients
  for each row execute function public.clients_audit();

-- Follow-ups ----------------------------------------------------------------

create or replace function public.lead_follow_ups_before_write()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.due_at := public.crm_follow_up_due_at(new.follow_up_date, new.follow_up_time);
  if new.owner_id is null then
    select owner_id into new.owner_id from public.leads where id = new.lead_id;
  end if;
  if new.status = 'pending' then
    new.completed_at := null;
    if tg_op = 'UPDATE' and new.due_at is distinct from old.due_at then
      new.reminded_at := null;
    end if;
  elsif new.completed_at is null then
    new.completed_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists lead_follow_ups_before_write on public.lead_follow_ups;
create trigger lead_follow_ups_before_write
  before insert or update on public.lead_follow_ups
  for each row execute function public.lead_follow_ups_before_write();

create or replace function public.lead_follow_ups_sync_lead()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lead_id uuid := case when tg_op = 'DELETE' then old.lead_id else new.lead_id end;
begin
  update public.leads l
  set next_follow_up_at = (
    select min(f.due_at) from public.lead_follow_ups f
    where f.lead_id = v_lead_id and f.status = 'pending'
  )
  where l.id = v_lead_id;

  if tg_op <> 'DELETE' then
    update public.leads set last_activity_at = now() where id = v_lead_id;
  end if;
  return null;
end;
$$;

drop trigger if exists lead_follow_ups_sync_lead on public.lead_follow_ups;
create trigger lead_follow_ups_sync_lead
  after insert or update or delete on public.lead_follow_ups
  for each row execute function public.lead_follow_ups_sync_lead();

-- Activities (notes, attachments, tasks, meetings, calls) -------------------

create or replace function public.lead_activity_before_write()
returns trigger
language plpgsql
set search_path = public
as $$
declare
  v_actor uuid := public.current_team_member_id();
begin
  if tg_table_name = 'lead_notes' then
    if tg_op = 'INSERT' then
      new.author_id := coalesce(new.author_id, v_actor);
    end if;
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.created_by := coalesce(new.created_by, v_actor);
  end if;
  if tg_table_name = 'lead_attachments' then
    return new;
  end if;

  if new.owner_id is null then
    select owner_id into new.owner_id from public.leads where id = new.lead_id;
  end if;
  if new.status = 'completed' then
    new.completed_at := coalesce(new.completed_at, now());
  else
    new.completed_at := null;
  end if;
  return new;
end;
$$;

create or replace function public.lead_activity_after_write()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_contact boolean := false;
begin
  if tg_table_name in ('lead_calls', 'lead_meetings') then
    if new.status = 'completed' then
      if tg_op = 'INSERT' then
        v_contact := true;
      else
        v_contact := old.status is distinct from 'completed';
      end if;
    end if;
  end if;

  update public.leads
  set
    last_activity_at = now(),
    first_contacted_at = case when v_contact then coalesce(first_contacted_at, now()) else first_contacted_at end
  where id = new.lead_id;
  return null;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array['lead_notes', 'lead_attachments', 'lead_tasks', 'lead_meetings', 'lead_calls']
  loop
    execute format('drop trigger if exists %I on public.%I', t || '_before_write', t);
    execute format(
      'create trigger %I before insert or update on public.%I for each row execute function public.lead_activity_before_write()',
      t || '_before_write', t);
    execute format('drop trigger if exists %I on public.%I', t || '_after_write', t);
    execute format(
      'create trigger %I after insert or update on public.%I for each row execute function public.lead_activity_after_write()',
      t || '_after_write', t);
  end loop;
end $$;
