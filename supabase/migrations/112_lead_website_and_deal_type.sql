-- Migration 112 — Lead website and deal type.
-- website: the prospect's site (optional).
-- deal_type: what the amount in expected_value_monthly means:
--   'retainer' = recurring monthly fee (every existing lead), 'one_time' = total for a one-off project.
-- The amount column keeps its name so existing triggers, RPCs and reports keep working.
-- Also: lead history records website / deal type changes (leads_after_write, from 107),
-- and merging keeps the other lead's website when the survivor has none (crm_merge_leads, from 109).

alter table public.leads
  add column if not exists website text,
  add column if not exists deal_type text not null default 'retainer'
    check (deal_type in ('retainer', 'one_time'));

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
    if new.deal_type is distinct from old.deal_type then
      perform public.crm_audit('lead', new.id, 'deal_type', old.deal_type, new.deal_type);
    end if;
    if new.website is distinct from old.website then
      perform public.crm_audit('lead', new.id, 'website', old.website, new.website);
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
    deal_type = coalesce(r.deal_type, l.deal_type),
    -- Keep the survivor's site, else take the other lead's.
    website = coalesce(r.website, l.website, o.website),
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
