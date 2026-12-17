-- Migration 129 — Website leads.
-- digicarotene.com forms send leads straight into the CRM instead of a Google Sheet.
--   leads.source_detail: which website form or popup a lead came from (null for every other lead).
--   leads.source_url: the page URL the form was filled on (null for every other lead).
--     The channel stays in leads.source = 'website_form' (already in the CRM Sources list).
--   submit_website_lead(): the only way the public website can write. Runs as owner, callable by anon only.
--     Validates and length-limits every field, sets source + source_detail server-side,
--     honeypot (silently ignored), same email/phone within 10 minutes counts once,
--     and refuses when more than 20 website leads arrived in the last 10 minutes.
--     Writes the lead plus one note with the form's other answers. No anon access to leads itself.
-- Owner and stage come from the existing leads_before_write trigger (assignment rules, else fallback owner; stage 'new').

alter table public.leads
  add column if not exists source_detail text,
  add column if not exists source_url text;

alter table public.leads
  drop constraint if exists leads_source_detail_check;
alter table public.leads
  add constraint leads_source_detail_check
  check (source_detail is null or source_detail in (
    'website_contact_page',
    'website_contact_popup',
    'website_enquiry_popup',
    'website_growth_audit_page',
    'website_growth_audit_popup',
    'website_quote_form',
    'website_quote_popup'
  ));

create index if not exists leads_source_detail_created_idx
  on public.leads (created_at desc)
  where source_detail is not null;

create or replace function public.submit_website_lead(
  p_form text,
  p_name text,
  p_email text default null,
  p_phone text default null,
  p_company text default null,
  p_website text default null,
  p_city text default null,
  p_campaign text default null,
  p_page_url text default null,
  p_details jsonb default '{}'::jsonb,
  p_honeypot text default null
)
returns text
language plpgsql
security definer
set search_path = public
as $$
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
$$;

revoke all on function public.submit_website_lead(text, text, text, text, text, text, text, text, text, jsonb, text) from public;
grant execute on function public.submit_website_lead(text, text, text, text, text, text, text, text, text, jsonb, text) to anon;

notify pgrst, 'reload schema';
