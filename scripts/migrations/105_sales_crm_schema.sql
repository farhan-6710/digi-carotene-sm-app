-- Migration 105 — Sales CRM columns and tables (R1).
-- Adds stage/owner/follow-up fields to leads, account fields to clients,
-- stage history + audit log, and owner/outcome fields on activities.
-- `leads.stage` starts nullable; migration 106 fills it and makes it required.
-- Old columns `status` and `lead_source` are kept (unused) for rollback.

alter table public.leads
  add column if not exists stage text
    check (stage in (
      'new', 'attempting', 'contacted', 'nurture', 'qualified', 'meeting',
      'proposal_sent', 'negotiation', 'won', 'lost', 'junk'
    )),
  add column if not exists owner_id uuid references public.team_members (id) on delete restrict,
  add column if not exists next_follow_up_at timestamptz,
  add column if not exists lost_reason text,
  add column if not exists lost_note text,
  add column if not exists service_interest text[] not null default '{}',
  add column if not exists expected_value_monthly numeric(12, 2)
    check (expected_value_monthly is null or expected_value_monthly >= 0),
  add column if not exists city text,
  add column if not exists source text,
  add column if not exists campaign text,
  add column if not exists phone_e164 text,
  add column if not exists first_contacted_at timestamptz,
  add column if not exists converted_client_id uuid references public.clients (id) on delete set null,
  add column if not exists converted_at timestamptz,
  add column if not exists created_by uuid references public.team_members (id) on delete set null,
  add column if not exists updated_by uuid references public.team_members (id) on delete set null,
  add column if not exists stage_changed_at timestamptz not null default now(),
  add column if not exists last_activity_at timestamptz,
  add column if not exists deleted_at timestamptz,
  add column if not exists deleted_by uuid references public.team_members (id) on delete set null;

-- Score becomes an optional 1–5 rating (no default, never drives stage).
alter table public.leads alter column lead_score drop not null;
alter table public.leads alter column lead_score drop default;

create index if not exists leads_owner_stage_idx on public.leads (owner_id, stage);
create index if not exists leads_next_follow_up_idx on public.leads (next_follow_up_at);
create index if not exists leads_phone_e164_idx on public.leads (phone_e164);
create index if not exists leads_email_lower_idx on public.leads (lower(email));
create index if not exists leads_deleted_at_idx on public.leads (deleted_at);

alter table public.clients
  add column if not exists account_owner_id uuid references public.team_members (id) on delete set null,
  add column if not exists source_lead_id uuid references public.leads (id) on delete set null,
  add column if not exists services text[] not null default '{}',
  add column if not exists retainer_monthly numeric(12, 2)
    check (retainer_monthly is null or retainer_monthly >= 0),
  add column if not exists contract_start date,
  add column if not exists renewal_date date,
  add column if not exists lifecycle text not null default 'active'
    check (lifecycle in ('onboarding', 'active', 'at_risk', 'paused', 'churned'));

create table if not exists public.lead_stage_history (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads (id) on delete cascade,
  from_stage text,
  to_stage text not null,
  changed_by uuid references public.team_members (id) on delete set null,
  changed_at timestamptz not null default now(),
  note text
);

create index if not exists lead_stage_history_lead_changed_idx
  on public.lead_stage_history (lead_id, changed_at);
create index if not exists lead_stage_history_to_stage_idx
  on public.lead_stage_history (to_stage, changed_at);

-- entity_type: lead | client | lead_import | lead_export | lead_bulk.
create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id uuid,
  field text not null,
  old_value text,
  new_value text,
  actor_id uuid references public.team_members (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists audit_log_entity_idx on public.audit_log (entity_type, entity_id, created_at desc);
create index if not exists audit_log_created_idx on public.audit_log (created_at desc);
create index if not exists audit_log_actor_idx on public.audit_log (actor_id, created_at desc);

-- Activities: assignee, attendees, reminder, link, outcome on close.
alter table public.lead_tasks
  add column if not exists owner_id uuid references public.team_members (id) on delete set null,
  add column if not exists created_by uuid references public.team_members (id) on delete set null,
  add column if not exists reminder_minutes integer check (reminder_minutes in (15, 60, 1440)),
  add column if not exists outcome text,
  add column if not exists completed_at timestamptz,
  add column if not exists reminded_at timestamptz;

alter table public.lead_meetings
  add column if not exists owner_id uuid references public.team_members (id) on delete set null,
  add column if not exists created_by uuid references public.team_members (id) on delete set null,
  add column if not exists attendee_ids uuid[] not null default '{}',
  add column if not exists reminder_minutes integer check (reminder_minutes in (15, 60, 1440)),
  add column if not exists meeting_link text,
  add column if not exists outcome text,
  add column if not exists completed_at timestamptz,
  add column if not exists reminded_at timestamptz;

alter table public.lead_calls
  add column if not exists owner_id uuid references public.team_members (id) on delete set null,
  add column if not exists created_by uuid references public.team_members (id) on delete set null,
  add column if not exists reminder_minutes integer check (reminder_minutes in (15, 60, 1440)),
  add column if not exists outcome text,
  add column if not exists completed_at timestamptz,
  add column if not exists reminded_at timestamptz;

alter table public.lead_notes
  add column if not exists author_id uuid references public.team_members (id) on delete set null;

alter table public.lead_attachments
  add column if not exists created_by uuid references public.team_members (id) on delete set null;

-- Follow-ups: exact due instant (UTC), outcome on close, reminder tracking.
alter table public.lead_follow_ups
  add column if not exists due_at timestamptz,
  add column if not exists outcome text
    check (outcome in ('connected', 'no_answer', 'busy_call_back', 'wrong_number', 'not_interested')),
  add column if not exists owner_id uuid references public.team_members (id) on delete set null,
  add column if not exists completed_at timestamptz,
  add column if not exists reminded_at timestamptz;

create index if not exists lead_follow_ups_due_idx on public.lead_follow_ups (status, due_at);

-- Follow-up date + "hh:mm AM" text (IST) → UTC instant. Date only → 23:59 IST.
create or replace function public.crm_follow_up_due_at(p_date date, p_time text)
returns timestamptz
language sql
stable
as $$
  select case
    when coalesce(p_time, '') ~* '^\s*\d{1,2}:\d{2}\s*(AM|PM)\s*$'
      then (to_timestamp(p_date::text || ' ' || upper(trim(p_time)), 'YYYY-MM-DD HH12:MI AM')::timestamp)
        at time zone 'Asia/Kolkata'
    else (p_date + time '23:59') at time zone 'Asia/Kolkata'
  end;
$$;

alter table public.notifications
  drop constraint if exists notifications_notification_type_check;

alter table public.notifications
  add constraint notifications_notification_type_check
  check (notification_type in (
    'approval', 'post_digest', 'task', 'task_digest',
    'lead_assigned', 'follow_up_reminder', 'sales_digest', 'meeting_reminder'
  ));
