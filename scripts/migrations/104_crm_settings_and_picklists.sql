-- Migration 104 — CRM settings, picklists, assignment rules, per-user prefs.
-- Picklist rows keep a stable `key` (stored on leads) and an editable `label`.
-- Rows are deactivated, never hard deleted.

create table if not exists public.crm_picklists (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('source', 'industry', 'service', 'city', 'lost_reason')),
  key text not null,
  label text not null,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (type, key)
);

create trigger set_crm_picklists_updated_at
  before update on public.crm_picklists
  for each row execute function public.handle_updated_at();

insert into public.crm_picklists (type, key, label, sort_order) values
  ('source', 'meta_ads', 'Meta Ads', 1),
  ('source', 'google_ads', 'Google Ads', 2),
  ('source', 'instagram_dm', 'Instagram DM', 3),
  ('source', 'website_form', 'Website form', 4),
  ('source', 'referral', 'Referral', 5),
  ('source', 'cold_call', 'Cold call', 6),
  ('source', 'event', 'Event', 7),
  ('source', 'other', 'Other', 8),
  ('service', 'smm', 'SMM', 1),
  ('service', 'paid_ads', 'Paid Ads', 2),
  ('service', 'content', 'Content', 3),
  ('service', 'branding', 'Branding', 4),
  ('service', 'website', 'Website', 5),
  ('service', 'seo', 'SEO', 6),
  ('industry', 'healthcare', 'Healthcare', 1),
  ('industry', 'restaurants', 'Restaurants', 2),
  ('industry', 'salons', 'Salons & Beauty', 3),
  ('industry', 'real_estate', 'Real Estate', 4),
  ('industry', 'education', 'Education', 5),
  ('industry', 'retail', 'Retail', 6),
  ('industry', 'fitness', 'Fitness', 7),
  ('industry', 'technology', 'Technology', 8),
  ('industry', 'other', 'Other', 9),
  ('city', 'hyderabad', 'Hyderabad', 1),
  ('city', 'secunderabad', 'Secunderabad', 2),
  ('city', 'bangalore', 'Bangalore', 3),
  ('lost_reason', 'budget', 'Budget', 1),
  ('lost_reason', 'no_response', 'No response', 2),
  ('lost_reason', 'chose_competitor', 'Chose competitor', 3),
  ('lost_reason', 'not_a_fit', 'Not a fit', 4),
  ('lost_reason', 'timing', 'Timing', 5),
  ('lost_reason', 'duplicate', 'Duplicate', 6),
  ('lost_reason', 'spam_junk', 'Spam/Junk', 7),
  ('lost_reason', 'other', 'Other', 8)
on conflict (type, key) do nothing;

-- Single row (id = true). Stage keys never change; only labels/order/visibility.
create table if not exists public.crm_settings (
  id boolean primary key default true check (id),
  stage_config jsonb not null default '[]'::jsonb,
  fallback_owner_id uuid references public.team_members (id) on delete set null,
  follow_up_offset_days integer not null default 1 check (follow_up_offset_days between 0 and 30),
  no_answer_nudge_attempts integer not null default 3 check (no_answer_nudge_attempts between 1 and 10),
  updated_at timestamptz not null default now()
);

create trigger set_crm_settings_updated_at
  before update on public.crm_settings
  for each row execute function public.handle_updated_at();

insert into public.crm_settings (id) values (true) on conflict (id) do nothing;

-- Conditions: {"sources": [...], "campaign": "text", "cities": [...], "services": [...]}.
-- Empty condition = matches anything. First active rule by priority wins.
create table if not exists public.assignment_rules (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  conditions jsonb not null default '{}'::jsonb,
  strategy text not null check (strategy in ('round_robin', 'fixed')),
  member_ids uuid[] not null default '{}',
  rr_pointer integer not null default 0,
  active boolean not null default true,
  priority integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger set_assignment_rules_updated_at
  before update on public.assignment_rules
  for each row execute function public.handle_updated_at();

-- Saved filter views per user (query = URL query string of the leads list).
create table if not exists public.crm_saved_views (
  id uuid primary key default gen_random_uuid(),
  team_member_id uuid not null references public.team_members (id) on delete cascade,
  name text not null,
  query text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists crm_saved_views_member_idx
  on public.crm_saved_views (team_member_id);

-- Per-user CRM preferences: list columns, list/board, Sales notification toggles.
create table if not exists public.crm_user_preferences (
  team_member_id uuid primary key references public.team_members (id) on delete cascade,
  lead_columns text[] not null default '{}',
  leads_view text not null default 'list' check (leads_view in ('list', 'board')),
  follow_up_reminders boolean not null default true,
  overdue_digest boolean not null default true,
  new_lead_assigned boolean not null default true,
  email_reminders boolean not null default false,
  updated_at timestamptz not null default now()
);

create trigger set_crm_user_preferences_updated_at
  before update on public.crm_user_preferences
  for each row execute function public.handle_updated_at();
