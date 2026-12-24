-- Only when the new app fails before the old tables are renamed: the website sends its leads to the old tables again.
-- Leads that came in through the website since the switch are copied back.

CREATE OR REPLACE FUNCTION public.submit_website_lead(p_form text, p_name text, p_email text DEFAULT NULL::text, p_phone text DEFAULT NULL::text, p_company text DEFAULT NULL::text, p_website text DEFAULT NULL::text, p_city text DEFAULT NULL::text, p_campaign text DEFAULT NULL::text, p_page_url text DEFAULT NULL::text, p_details jsonb DEFAULT '{}'::jsonb, p_honeypot text DEFAULT NULL::text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_name text := trim(coalesce(p_name, ''));
  v_email text := nullif(lower(trim(coalesce(p_email, ''))), '');
  v_phone text := nullif(trim(coalesce(p_phone, '')), '');
  v_digits text;
  v_e164 text;
  v_lead_id uuid;
  v_note text := '';
  v_key text;
  v_value text;
  v_page_url text := nullif(left(trim(coalesce(p_page_url, '')), 500), '');
begin
  if p_form is null or p_form not in (
    'website_contact_page', 'website_contact_popup', 'website_enquiry_popup',
    'website_growth_audit_page', 'website_growth_audit_popup',
    'website_quote_form', 'website_quote_popup'
  ) then
    raise exception 'invalid_form' using errcode = '22023';
  end if;

  -- Honeypot: bots fill the hidden field. Pretend success, save nothing.
  if coalesce(trim(p_honeypot), '') <> '' then
    return 'ok';
  end if;

  if char_length(v_name) < 2 or char_length(v_name) > 120 then
    raise exception 'invalid_name' using errcode = '22023';
  end if;

  if v_email is not null
    and (char_length(v_email) > 254 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then
    raise exception 'invalid_email' using errcode = '22023';
  end if;

  if v_phone is not null then
    v_digits := regexp_replace(v_phone, '\D', '', 'g');
    if char_length(v_phone) > 32 or char_length(v_digits) not between 7 and 15 then
      raise exception 'invalid_phone' using errcode = '22023';
    end if;
    -- Bare 10-digit number = Indian mobile; anything else already carries its country code.
    v_e164 := case when char_length(v_digits) = 10 then '+91' || v_digits else '+' || v_digits end;
  end if;

  if v_email is null and v_phone is null then
    raise exception 'contact_required' using errcode = '22023';
  end if;

  if v_page_url is not null and v_page_url !~* '^https?://' then
    raise exception 'invalid_page_url' using errcode = '22023';
  end if;

  if p_details is not null and jsonb_typeof(p_details) <> 'object' then
    raise exception 'invalid_details' using errcode = '22023';
  end if;

  -- Same person again within 10 minutes (double click, resend): keep the first lead.
  if exists (
    select 1 from public.leads
    where source_detail is not null
      and created_at > now() - interval '10 minutes'
      and ((v_email is not null and lower(email) = v_email)
        or (v_e164 is not null and phone_e164 = v_e164))
  ) then
    return 'ok';
  end if;

  if (
    select count(*) from public.leads
    where source_detail is not null and created_at > now() - interval '10 minutes'
  ) >= 20 then
    raise exception 'rate_limited' using errcode = '54000';
  end if;

  insert into public.leads (
    name, email, phone, phone_e164, company, website, city,
    source, source_detail, source_url, campaign
  )
  values (
    v_name,
    v_email,
    v_phone,
    v_e164,
    nullif(left(trim(coalesce(p_company, '')), 200), ''),
    nullif(left(trim(coalesce(p_website, '')), 300), ''),
    nullif(left(trim(coalesce(p_city, '')), 120), ''),
    'website_form',
    p_form,
    v_page_url,
    nullif(left(trim(coalesce(p_campaign, '')), 200), '')
  )
  returning id into v_lead_id;

  -- Other answers (service, budget, message, page, UTMs…) as one note: max 40 fields.
  for v_key, v_value in
    select left(regexp_replace(key, '[^A-Za-z0-9_]', '', 'g'), 40),
           left(trim(case when jsonb_typeof(value) = 'string' then value #>> '{}' else value::text end), 2000)
    from jsonb_each(coalesce(p_details, '{}'::jsonb))
    limit 40
  loop
    continue when v_key = '' or coalesce(v_value, '') = '';
    v_note := v_note || v_key || ': ' || v_value || E'\n';
  end loop;

  if v_note <> '' then
    insert into public.lead_notes (lead_id, body)
    values (v_lead_id, left('Website form answers' || E'\n' || v_note, 10000));
  end if;

  return 'ok';
end;
$function$;

insert into public.leads (id, name, email, phone, phone_e164, company, website, city, source, source_detail, source_url, campaign, created_at)
select id, name, email, phone, phone_e164, company, website, city, source, source_detail, source_url, campaign, created_at
from public.dc_leads n
where source_detail is not null and not exists (select 1 from public.leads o where o.id = n.id);

insert into public.lead_notes (id, lead_id, body, created_at)
select n.id, n.lead_id, n.body, n.created_at
from public.dc_lead_notes n
join public.dc_leads l on l.id = n.lead_id
where l.source_detail is not null and n.author_id is null
  and not exists (select 1 from public.lead_notes o where o.id = n.id)
  and not exists (select 1 from public.lead_attachments a where a.lead_id = n.lead_id);

-- The old app may save again
grant insert, update, delete on
  public.adset_benchmarks,
  public.adset_kpi_config,
  public.assignment_rules,
  public.audit_log,
  public.campaign_benchmarks,
  public.campaign_kpi_config,
  public.campaign_settings_snapshots,
  public.clients,
  public.crm_backup_lead_calls,
  public.crm_backup_lead_follow_ups,
  public.crm_backup_lead_meetings,
  public.crm_backup_lead_notes,
  public.crm_backup_lead_tasks,
  public.crm_backup_leads,
  public.crm_migration_review,
  public.crm_picklists,
  public.crm_saved_views,
  public.crm_settings,
  public.crm_user_preferences,
  public.currencies,
  public.dev_project_team_members,
  public.dev_projects,
  public.growth_ad_accounts,
  public.growth_ad_ad,
  public.growth_ad_adset_daily_metrics,
  public.growth_ad_adsets,
  public.growth_ad_asset_group_daily_metrics,
  public.growth_ad_call_metrics,
  public.growth_ad_campaign_daily_metrics,
  public.growth_ad_daily_metrics,
  public.growth_job_runs,
  public.growth_organic_accounts,
  public.growth_organic_daily_followers,
  public.growth_organic_posts_metrics,
  public.growth_organic_profiles,
  public.lead_attachments,
  public.lead_calls,
  public.lead_follow_ups,
  public.lead_meetings,
  public.lead_notes,
  public.lead_stage_history,
  public.lead_tasks,
  public.leads,
  public.notifications,
  public.other_project_team_members,
  public.other_projects,
  public.post_approval_requests,
  public.posts,
  public.production_plan_items,
  public.production_plan_team_members,
  public.production_plans,
  public.profiles,
  public.project_messages,
  public.shoot_bookings,
  public.sm_project_team_members,
  public.sm_projects,
  public.subtask_assignees,
  public.subtasks,
  public.task_activity,
  public.task_assignees,
  public.task_attachments,
  public.task_checklist_items,
  public.task_comment_reads,
  public.task_comments,
  public.task_dependencies,
  public.task_followers,
  public.task_saved_views,
  public.task_tags,
  public.tasks,
  public.team_members,
  public.team_todos
to authenticated;
grant execute on function
  public.convert_lead_to_client(uuid, jsonb, jsonb, uuid),
  public.crm_merge_leads(uuid, uuid, jsonb),
  public.task_add_dependency(uuid, uuid),
  public.task_reschedule(uuid, timestamptz, boolean, text),
  public.task_transition(uuid, text, text, uuid, text)
to authenticated;
