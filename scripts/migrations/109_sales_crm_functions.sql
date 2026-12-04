-- Migration 109 — Sales CRM functions.
-- App RPCs (one transaction each, permission checked inside):
--   crm_find_duplicates      leads/clients with the same phone or email
--   crm_bulk_update_leads    stage / owner / tag / delete / restore for many leads
--   crm_merge_leads          move notes & activities to the survivor, soft-delete the other
--   convert_lead_to_client   client (+ first project) from a Won lead
-- Cron functions (service role only, see scripts/php/send_sales_*.php):
--   crm_create_due_reminders, crm_create_overdue_digest, crm_purge_expired

create or replace function public.crm_phone_digits(p_phone text)
returns text
language sql
immutable
as $$
  select right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 10);
$$;

create or replace function public.crm_find_duplicates(
  p_phone_e164 text, p_email text, p_exclude_lead_id uuid default null
)
returns table (kind text, id uuid, name text, stage text, owner_name text)
language sql
stable
security definer
set search_path = public
as $$
  select 'lead', l.id, l.name, l.stage, t.member_name
  from public.leads l
  left join public.team_members t on t.id = l.owner_id
  where public.is_crm_user()
    and l.deleted_at is null
    and (p_exclude_lead_id is null or l.id <> p_exclude_lead_id)
    and (
      (coalesce(p_phone_e164, '') <> '' and l.phone_e164 = p_phone_e164)
      or (coalesce(p_email, '') <> '' and lower(l.email) = lower(trim(p_email)))
    )
  union all
  select 'client', c.id, c.client_name, null, t.member_name
  from public.clients c
  left join public.team_members t on t.id = c.account_owner_id
  where public.is_crm_user()
    and (
      (length(public.crm_phone_digits(p_phone_e164)) = 10
        and public.crm_phone_digits(c.mobile_number) = public.crm_phone_digits(p_phone_e164))
      or (coalesce(p_email, '') <> '' and lower(c.email) = lower(trim(p_email)))
    )
  limit 5;
$$;

-- Runs as the caller, so RLS + triggers still apply (sales execs only touch own leads).
-- Returns the number of leads changed.
create or replace function public.crm_bulk_update_leads(
  p_ids uuid[], p_action text, p_value text default null, p_lost_reason text default null
)
returns integer
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_count integer := 0;
  v_actor uuid := public.current_team_member_id();
begin
  if not public.is_crm_user() then
    raise exception 'No CRM access.';
  end if;

  if p_action = 'stage' then
    update public.leads
    set stage = p_value,
        lost_reason = case when p_value in ('lost', 'junk') then coalesce(p_lost_reason, lost_reason) else lost_reason end
    where id = any(p_ids)
      and deleted_at is null
      and stage is distinct from p_value
      and not (stage = 'won' and converted_client_id is not null)
      and (p_value not in ('proposal_sent', 'negotiation', 'won') or expected_value_monthly is not null);
    get diagnostics v_count = row_count;

  elsif p_action = 'owner' then
    if not public.is_crm_manager() then
      raise exception 'Only admins and sales managers can reassign leads.';
    end if;
    perform set_config('crm.skip_notify', 'on', true);
    update public.leads set owner_id = p_value::uuid
    where id = any(p_ids) and deleted_at is null and owner_id is distinct from p_value::uuid;
    get diagnostics v_count = row_count;
    perform set_config('crm.skip_notify', 'off', true);
    if v_count > 0 and p_value::uuid is distinct from v_actor then
      insert into public.notifications (recipient_team_member_id, notification_type, title, message)
      values (p_value::uuid, 'lead_assigned', 'Leads assigned',
        'You''ve been assigned ' || v_count || ' lead' || case when v_count = 1 then '' else 's' end);
    end if;

  elsif p_action = 'tag' then
    update public.leads
    set tags = array_append(tags, trim(p_value))
    where id = any(p_ids) and deleted_at is null and not (trim(p_value) = any(tags));
    get diagnostics v_count = row_count;

  elsif p_action in ('delete', 'restore') then
    if not public.is_crm_admin() then
      raise exception 'Only admins can delete or restore leads.';
    end if;
    update public.leads
    set deleted_at = case when p_action = 'delete' then now() end,
        deleted_by = case when p_action = 'delete' then v_actor end
    where id = any(p_ids)
      and (case when p_action = 'delete' then deleted_at is null else deleted_at is not null end);
    get diagnostics v_count = row_count;

  else
    raise exception 'Unknown bulk action: %', p_action;
  end if;

  insert into public.audit_log (entity_type, entity_id, field, old_value, new_value, actor_id)
  values ('lead_bulk', null, p_action, v_count || ' of ' || coalesce(array_length(p_ids, 1), 0), p_value, v_actor);

  return v_count;
end;
$$;

-- p_fields: chosen values for the survivor, e.g. {"name": "...", "email": "..."}.
create or replace function public.crm_merge_leads(
  p_survivor_id uuid, p_other_id uuid, p_fields jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  r public.leads%rowtype;
begin
  if not public.is_crm_manager() then
    raise exception 'Only admins and sales managers can merge leads.';
  end if;
  if p_survivor_id = p_other_id then
    raise exception 'Pick a different lead to merge with.';
  end if;
  if not exists (select 1 from public.leads where id = p_other_id and deleted_at is null and converted_client_id is null) then
    raise exception 'The other lead is missing, deleted or already converted.';
  end if;

  r := jsonb_populate_record(null::public.leads, coalesce(p_fields, '{}'));

  update public.leads l set
    name = coalesce(r.name, l.name),
    company = coalesce(r.company, l.company),
    email = coalesce(r.email, l.email),
    phone = coalesce(r.phone, l.phone),
    phone_e164 = coalesce(r.phone_e164, l.phone_e164),
    source = coalesce(r.source, l.source),
    campaign = coalesce(r.campaign, l.campaign),
    industry = coalesce(r.industry, l.industry),
    city = coalesce(r.city, l.city),
    expected_value_monthly = coalesce(r.expected_value_monthly, l.expected_value_monthly),
    service_interest = coalesce(r.service_interest, l.service_interest),
    owner_id = coalesce(r.owner_id, l.owner_id),
    tags = (select array(select distinct unnest(l.tags || coalesce(o.tags, '{}'))))
  from public.leads o
  where l.id = p_survivor_id and o.id = p_other_id;

  if not found then
    raise exception 'Lead not found.';
  end if;

  update public.lead_notes set lead_id = p_survivor_id where lead_id = p_other_id;
  update public.lead_attachments set lead_id = p_survivor_id where lead_id = p_other_id;
  update public.lead_tasks set lead_id = p_survivor_id where lead_id = p_other_id;
  update public.lead_meetings set lead_id = p_survivor_id where lead_id = p_other_id;
  update public.lead_calls set lead_id = p_survivor_id where lead_id = p_other_id;
  update public.lead_follow_ups set lead_id = p_survivor_id where lead_id = p_other_id;
  update public.lead_stage_history set lead_id = p_survivor_id where lead_id = p_other_id;

  perform set_config('crm.merging', 'on', true);
  update public.leads set deleted_at = now(), deleted_by = public.current_team_member_id()
  where id = p_other_id;
  perform set_config('crm.merging', 'off', true);

  perform public.crm_audit('lead', p_survivor_id, 'merged', p_other_id::text, p_survivor_id::text);
end;
$$;

-- p_client:  {client_name, primary_contact_name, mobile_number, email, website_name,
--             services[], retainer_monthly, account_owner_id}
-- p_project: null or {type: social|ads|website, project_name, manager_id}
-- p_existing_client_id: link to this client instead of creating one.
create or replace function public.convert_lead_to_client(
  p_lead_id uuid, p_client jsonb, p_project jsonb default null, p_existing_client_id uuid default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_lead public.leads%rowtype;
  v_client_id uuid;
  v_project_id uuid;
  v_manager uuid;
  v_type text;
begin
  select * into v_lead from public.leads where id = p_lead_id and deleted_at is null;
  if not found or not public.crm_can_edit_lead(p_lead_id) then
    raise exception 'Lead not found or you cannot convert it.';
  end if;
  if v_lead.stage <> 'won' then
    raise exception 'Only Won leads can be converted.';
  end if;
  if v_lead.converted_client_id is not null then
    raise exception 'This lead is already converted.';
  end if;

  if p_existing_client_id is not null then
    update public.clients
    set source_lead_id = coalesce(source_lead_id, p_lead_id),
        account_owner_id = coalesce(account_owner_id, v_lead.owner_id)
    where id = p_existing_client_id
    returning id into v_client_id;
    if v_client_id is null then
      raise exception 'Client not found.';
    end if;
  else
    if coalesce(trim(p_client ->> 'client_name'), '') = '' then
      raise exception 'Client name is required.';
    end if;
    insert into public.clients (
      client_name, primary_contact_name, mobile_number, email, website_name,
      services, retainer_monthly, account_owner_id, source_lead_id, lifecycle
    ) values (
      trim(p_client ->> 'client_name'),
      nullif(trim(coalesce(p_client ->> 'primary_contact_name', '')), ''),
      nullif(trim(coalesce(p_client ->> 'mobile_number', '')), ''),
      nullif(lower(trim(coalesce(p_client ->> 'email', ''))), ''),
      nullif(trim(coalesce(p_client ->> 'website_name', '')), ''),
      coalesce(array(select jsonb_array_elements_text(p_client -> 'services')), '{}'),
      nullif(p_client ->> 'retainer_monthly', '')::numeric,
      coalesce(nullif(p_client ->> 'account_owner_id', '')::uuid, v_lead.owner_id),
      p_lead_id,
      'onboarding'
    )
    returning id into v_client_id;
  end if;

  if p_project is not null then
    v_type := p_project ->> 'type';
    v_manager := nullif(p_project ->> 'manager_id', '')::uuid;
    if v_manager is null or coalesce(trim(p_project ->> 'project_name'), '') = '' then
      raise exception 'Project name and project manager are required.';
    end if;

    if v_type = 'social' then
      insert into public.sm_projects (project_name, client_id, manager_id)
      values (trim(p_project ->> 'project_name'), v_client_id, v_manager)
      returning id into v_project_id;
      insert into public.sm_project_team_members (project_id, member_id)
      select v_project_id, id from public.team_members where team_role = 'admin' and id <> v_manager;
    elsif v_type = 'website' then
      insert into public.dev_projects (project_name, client_id, manager_id, status)
      values (trim(p_project ->> 'project_name'), v_client_id, v_manager, 'active')
      returning id into v_project_id;
      insert into public.dev_project_team_members (project_id, member_id)
      select v_project_id, id from public.team_members where team_role = 'admin' and id <> v_manager;
    elsif v_type = 'ads' then
      insert into public.other_projects (project_name, client_id, manager_id)
      values (trim(p_project ->> 'project_name'), v_client_id, v_manager)
      returning id into v_project_id;
      insert into public.other_project_team_members (project_id, member_id)
      select v_project_id, id from public.team_members where team_role = 'admin' and id <> v_manager;
    else
      raise exception 'Unknown project type: %', v_type;
    end if;
  end if;

  update public.leads set converted_client_id = v_client_id, converted_at = now() where id = p_lead_id;
  perform public.crm_audit('lead', p_lead_id, 'converted', null, v_client_id::text);
  return v_client_id;
end;
$$;

grant execute on function public.crm_find_duplicates(text, text, uuid) to authenticated;
grant execute on function public.crm_bulk_update_leads(uuid[], text, text, text) to authenticated;
grant execute on function public.crm_merge_leads(uuid, uuid, jsonb) to authenticated;
grant execute on function public.convert_lead_to_client(uuid, jsonb, jsonb, uuid) to authenticated;

-- Cron ----------------------------------------------------------------------
-- Each returns the notifications it created so the PHP script can email the
-- people who switched on email reminders.

create or replace function public.crm_create_due_reminders()
returns table (recipient_id uuid, email text, title text, message text, wants_email boolean)
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
begin
  drop table if exists pg_temp.crm_due;
  create temp table crm_due (kind text, row_id uuid, recipient uuid, title text, message text, lead_id uuid);

  insert into crm_due
  select 'follow_up', f.id, f.owner_id, 'Follow-up due',
    'Follow up with ' || l.name || coalesce(' — ' || nullif(f.note, ''), ''), l.id
  from public.lead_follow_ups f
  join public.leads l on l.id = f.lead_id and l.deleted_at is null
  where f.status = 'pending' and f.reminded_at is null and f.owner_id is not null
    and f.due_at <= now() and f.due_at > now() - interval '1 day';

  insert into crm_due
  select 'meeting', m.id, unnest(array[m.owner_id] || m.attendee_ids), 'Meeting reminder',
    m.title || ' with ' || l.name || ' at ' || m.from_time, l.id
  from public.lead_meetings m
  join public.leads l on l.id = m.lead_id and l.deleted_at is null
  where m.status <> 'completed' and m.reminded_at is null and m.reminder_minutes is not null
    and public.crm_follow_up_due_at(m.from_date, m.from_time) - make_interval(mins => m.reminder_minutes) <= now()
    and public.crm_follow_up_due_at(m.from_date, m.from_time) > now() - interval '1 day';

  insert into crm_due
  select 'call', c.id, c.owner_id, 'Call reminder', c.title || ' — ' || l.name || ' at ' || c.start_time, l.id
  from public.lead_calls c
  join public.leads l on l.id = c.lead_id and l.deleted_at is null
  where c.status <> 'completed' and c.reminded_at is null and c.reminder_minutes is not null
    and public.crm_follow_up_due_at(c.start_date, c.start_time) - make_interval(mins => c.reminder_minutes) <= now()
    and public.crm_follow_up_due_at(c.start_date, c.start_time) > now() - interval '1 day';

  insert into crm_due
  select 'task', t.id, t.owner_id, 'Task reminder', t.title || ' — ' || l.name, l.id
  from public.lead_tasks t
  join public.leads l on l.id = t.lead_id and l.deleted_at is null
  where t.status <> 'completed' and t.reminded_at is null and t.reminder_minutes is not null
    and public.crm_follow_up_due_at(t.eta_date, t.eta_time) - make_interval(mins => t.reminder_minutes) <= now()
    and public.crm_follow_up_due_at(t.eta_date, t.eta_time) > now() - interval '1 day';

  update public.lead_follow_ups set reminded_at = now() where id in (select row_id from crm_due where kind = 'follow_up');
  update public.lead_meetings set reminded_at = now() where id in (select row_id from crm_due where kind = 'meeting');
  update public.lead_calls set reminded_at = now() where id in (select row_id from crm_due where kind = 'call');
  update public.lead_tasks set reminded_at = now() where id in (select row_id from crm_due where kind = 'task');

  delete from crm_due d
  where d.recipient is null
    or exists (
      select 1 from public.crm_user_preferences p
      where p.team_member_id = d.recipient and not p.follow_up_reminders
    );

  insert into public.notifications (recipient_team_member_id, notification_type, title, message, related_id)
  select distinct recipient, case when kind = 'follow_up' then 'follow_up_reminder' else 'meeting_reminder' end,
    title, message, lead_id
  from crm_due;

  return query
  select distinct d.recipient, t.email, d.title, d.message, coalesce(p.email_reminders, false)
  from crm_due d
  join public.team_members t on t.id = d.recipient
  left join public.crm_user_preferences p on p.team_member_id = d.recipient;
end;
$$;

create or replace function public.crm_create_overdue_digest()
returns table (recipient_id uuid, email text, title text, message text, wants_email boolean)
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
begin
  drop table if exists pg_temp.crm_digest;
  create temp table crm_digest as
  select l.owner_id as recipient, count(*) as overdue,
    string_agg(l.name, ', ' order by l.next_follow_up_at) as names
  from public.leads l
  where l.deleted_at is null
    and l.stage not in ('won', 'lost', 'junk')
    and l.next_follow_up_at < now()
    and l.owner_id is not null
  group by l.owner_id;

  delete from crm_digest d
  where exists (
    select 1 from public.crm_user_preferences p
    where p.team_member_id = d.recipient and not p.overdue_digest
  );

  insert into public.notifications (recipient_team_member_id, notification_type, title, message)
  select recipient, 'sales_digest',
    overdue || ' overdue follow-up' || case when overdue = 1 then '' else 's' end,
    left(names, 400)
  from crm_digest;

  return query
  select d.recipient, t.email,
    d.overdue || ' overdue follow-up' || case when d.overdue = 1 then '' else 's' end,
    left(d.names, 400), coalesce(p.email_reminders, false)
  from crm_digest d
  join public.team_members t on t.id = d.recipient
  left join public.crm_user_preferences p on p.team_member_id = d.recipient;
end;
$$;

-- Soft-deleted leads after 30 days; audit rows after 2 years.
create or replace function public.crm_purge_expired()
returns table (leads_purged integer, audit_rows_purged integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_leads integer;
  v_audit integer;
begin
  delete from public.leads where deleted_at < now() - interval '30 days';
  get diagnostics v_leads = row_count;
  delete from public.audit_log where created_at < now() - interval '2 years';
  get diagnostics v_audit = row_count;
  return query select v_leads, v_audit;
end;
$$;

revoke execute on function public.crm_create_due_reminders() from public, anon, authenticated;
revoke execute on function public.crm_create_overdue_digest() from public, anon, authenticated;
revoke execute on function public.crm_purge_expired() from public, anon, authenticated;
grant execute on function public.crm_create_due_reminders() to service_role;
grant execute on function public.crm_create_overdue_digest() to service_role;
grant execute on function public.crm_purge_expired() to service_role;
