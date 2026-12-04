-- Migration 106 — Move existing leads onto the R1 pipeline (spec "Data migration plan").
-- Safe to run more than once: only leads with stage IS NULL are migrated.
-- Dry run first on a copy of the database and check the review table.
--
-- Decisions (edit before running if the business wants something else):
--   D2 fallback owner = crm_settings.fallback_owner_id, else the oldest admin.
--   D3 'advertisement' → 'meta_ads'. Old source label copied into campaign.
--   D4 score set to null when every lead has score 1.
--
-- Review rows land in public.crm_migration_review — export it as CSV from the
-- Supabase table editor (fallback owner, unparsed phones, unmatched industry,
-- score-5 leads moved to Won).
-- Rollback = restore leads from public.crm_backup_leads (and the other backups).

-- 1. Backups (created on the first run only).
create table if not exists public.crm_backup_leads as table public.leads;
create table if not exists public.crm_backup_lead_notes as table public.lead_notes;
create table if not exists public.crm_backup_lead_follow_ups as table public.lead_follow_ups;
create table if not exists public.crm_backup_lead_tasks as table public.lead_tasks;
create table if not exists public.crm_backup_lead_meetings as table public.lead_meetings;
create table if not exists public.crm_backup_lead_calls as table public.lead_calls;

create table if not exists public.crm_migration_review (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid,
  issue text not null,
  detail text,
  created_at timestamptz not null default now()
);

-- Keep updated_at untouched so history can use it.
alter table public.leads disable trigger set_leads_updated_at;

-- Leads still to migrate, with their new stage.
drop table if exists pg_temp.crm_mig;
create temp table crm_mig as
select
  l.id,
  case
    when l.lead_score = 5 then 'won'
    when l.status = 'not_contacted' then 'new'
    when l.status = 'attempted_to_contact' then 'attempting'
    when l.status = 'contacted' then 'contacted'
    when l.status = 'contact_in_future' then 'nurture'
    when l.status = 'pre_qualified' then 'qualified'
    when l.status in ('not_qualified', 'lost_lead') then 'lost'
    when l.status = 'junk_lead' then 'junk'
    else 'new'
  end as new_stage,
  regexp_replace(coalesce(l.phone, ''), '\D', '', 'g') as digits,
  (
    select p.key from public.crm_picklists p
    where p.type = 'industry' and lower(p.label) = lower(trim(coalesce(l.industry, '')))
    limit 1
  ) as industry_key
from public.leads l
where l.stage is null;

-- 2. Status → stage (+ lost reason), stage clock starts at updated_at.
update public.leads l
set
  stage = m.new_stage,
  stage_changed_at = l.updated_at,
  lost_reason = case
    when m.new_stage <> 'lost' and m.new_stage <> 'junk' then l.lost_reason
    when l.status = 'not_qualified' then 'not_a_fit'
    when l.status = 'junk_lead' then 'spam_junk'
    else 'other'
  end,
  lost_note = case when l.status = 'lost_lead' and m.new_stage = 'lost' then 'migrated' else l.lost_note end
from crm_mig m
where m.id = l.id;

insert into public.crm_migration_review (lead_id, issue, detail)
select l.id, 'score_5_won', 'Score 5 moved to Won — check manually (old status: ' || l.status || ')'
from public.leads l join crm_mig m on m.id = l.id
where l.lead_score = 5;

-- 3. Owner = creator, else fallback owner.
do $$
declare
  v_fallback uuid := coalesce(
    (select fallback_owner_id from public.crm_settings where id),
    (select id from public.team_members where team_role = 'admin' order by created_at limit 1)
  );
begin
  if v_fallback is null and exists (select 1 from crm_mig) then
    raise exception 'No fallback owner: set crm_settings.fallback_owner_id or add an admin first.';
  end if;

  insert into public.crm_migration_review (lead_id, issue, detail)
  select l.id, 'fallback_owner', 'No creator — assigned to fallback owner'
  from public.leads l join crm_mig m on m.id = l.id
  where l.owner_id is null and l.created_by is null;

  update public.leads l
  set owner_id = coalesce(l.created_by, v_fallback)
  from crm_mig m
  where m.id = l.id and l.owner_id is null;
end $$;

-- 4. Source mapping (old label kept in campaign for traceability).
update public.leads l
set
  source = case l.lead_source
    when 'advertisement' then 'meta_ads'
    when 'facebook' then 'meta_ads'
    when 'cold_call' then 'cold_call'
    when 'employee_referral' then 'referral'
    when 'external_referral' then 'referral'
    when 'partner' then 'referral'
    when 'web_download' then 'website_form'
    when 'web_research' then 'website_form'
    when 'online_store' then 'website_form'
    when 'trade_show' then 'event'
    when 'seminar_partner' then 'event'
    when 'internal_seminar' then 'event'
    else 'other'
  end,
  campaign = coalesce(l.campaign, 'Legacy source: ' || l.lead_source)
from crm_mig m
where m.id = l.id and l.source is null;

-- 5. Phone → E.164 (+91 default). Unparsed rows go to review.
update public.leads l
set phone_e164 = case
  when m.digits = '' then null
  when trim(l.phone) like '+%' and length(m.digits) between 8 and 15 then '+' || m.digits
  when length(m.digits) = 10 then '+91' || m.digits
  when length(m.digits) = 12 and m.digits like '91%' then '+' || m.digits
  when length(m.digits) = 11 and m.digits like '0%' then '+91' || substr(m.digits, 2)
  else null
end
from crm_mig m
where m.id = l.id;

insert into public.crm_migration_review (lead_id, issue, detail)
select l.id, 'phone_unparsed', l.phone
from public.leads l join crm_mig m on m.id = l.id
where coalesce(trim(l.phone), '') <> '' and l.phone_e164 is null;

-- 6. Industry text → picklist key; otherwise move it to company (if empty).
insert into public.crm_migration_review (lead_id, issue, detail)
select l.id, 'industry_unmatched', l.industry
from public.leads l join crm_mig m on m.id = l.id
where coalesce(trim(l.industry), '') <> '' and m.industry_key is null;

update public.leads l
set
  company = case
    when m.industry_key is null and coalesce(trim(l.company), '') = '' then trim(l.industry)
    else l.company
  end,
  industry = m.industry_key
from crm_mig m
where m.id = l.id and coalesce(trim(l.industry), '') <> '';

-- 7. Follow-up due instants, then next follow-up = earliest pending one.
update public.lead_follow_ups
set due_at = public.crm_follow_up_due_at(follow_up_date, follow_up_time)
where due_at is null;

update public.leads l
set next_follow_up_at = (
  select min(f.due_at) from public.lead_follow_ups f
  where f.lead_id = l.id and f.status = 'pending'
)
from crm_mig m
where m.id = l.id and l.stage not in ('won', 'lost', 'junk');

-- 8. Score: null everything when every lead is 1 (only on the first run).
do $$
begin
  if exists (select 1 from crm_mig)
    and not exists (select 1 from public.leads where lead_score is not null and lead_score <> 1) then
    update public.leads set lead_score = null;
  end if;
end $$;

-- Activity dates used by the list and the dashboard.
update public.leads l
set last_activity_at = greatest(
  (select max(created_at) from public.lead_notes where lead_id = l.id),
  (select max(created_at) from public.lead_calls where lead_id = l.id),
  (select max(created_at) from public.lead_meetings where lead_id = l.id),
  (select max(created_at) from public.lead_tasks where lead_id = l.id)
)
from crm_mig m
where m.id = l.id;

update public.leads l
set first_contacted_at = least(
  (select min(created_at) from public.lead_calls where lead_id = l.id and status = 'completed'),
  (select min(created_at) from public.lead_meetings where lead_id = l.id and status = 'completed')
)
from crm_mig m
where m.id = l.id and l.first_contacted_at is null;

-- 9. One history row per migrated lead (changed_by = system / null).
insert into public.lead_stage_history (lead_id, from_stage, to_stage, changed_by, changed_at, note)
select l.id, null, l.stage, null, l.updated_at, 'migrated'
from public.leads l join crm_mig m on m.id = l.id
where not exists (select 1 from public.lead_stage_history h where h.lead_id = l.id);

alter table public.leads enable trigger set_leads_updated_at;

-- Stage is required from now on.
alter table public.leads alter column stage set default 'new';
alter table public.leads alter column stage set not null;

-- 10. Verify (run these by hand):
--   select status, stage, count(*) from public.leads group by 1, 2 order by 1, 2;
--   select count(*) from public.leads where owner_id is null;           -- expect 0
--   select issue, count(*) from public.crm_migration_review group by 1;
--   select * from public.leads order by random() limit 20;              -- spot-check
