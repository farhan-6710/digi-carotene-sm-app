-- Migration 111 — CRM revamp: picklist category, "lead goes cold" setting, agency sources and lost reasons.
-- Apply before deploying the build that reads these columns. Safe to run twice.

alter table public.crm_picklists add column if not exists category text;

alter table public.crm_settings
  add column if not exists cold_after_days integer not null default 14
  check (cold_after_days between 1 and 90);

insert into public.crm_picklists (type, key, label, sort_order, category) value   s
  ('source', 'linkedin', 'LinkedIn', 9, 'inbound'),
  ('source', 'whatsapp', 'WhatsApp', 10, 'inbound'),
  ('source', 'phone_call', 'Phone call', 11, 'inbound'),
  ('source', 'email', 'Email', 12, 'inbound'),
  ('source', 'google_business_profile', 'Google Business Profile', 13, 'inbound'),
  ('source', 'directory', 'Marketplace / directory', 14, 'inbound'),
  ('source', 'existing_client', 'Existing client', 15, 'referral'),
  ('lost_reason', 'chose_freelancer', 'Chose a freelancer', 9, 'lost'),
  ('lost_reason', 'moved_in_house', 'Moved in-house', 10, 'lost'),
  ('lost_reason', 'price_too_high', 'Price too high', 11, 'lost'),
  ('lost_reason', 'not_a_service', 'Not a service we offer', 12, 'junk'),
  ('lost_reason', 'wrong_location', 'Wrong location or market', 13, 'junk'),
  ('lost_reason', 'not_real_requirement', 'Not a real requirement', 14, 'junk')
on conflict (type, key) do nothing;

update public.crm_picklists set category = case
    when key in ('referral') then 'referral'
    when key in ('cold_call', 'event') then 'outbound'
    else 'inbound'
  end
where type = 'source' and category is null;

update public.crm_picklists set category = case
    when key in ('budget', 'no_response', 'chose_competitor', 'timing') then 'lost'
    when key in ('not_a_fit', 'duplicate', 'spam_junk') then 'junk'
    else 'both'
  end
where type = 'lost_reason' and category is null;
