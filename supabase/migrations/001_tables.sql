-- 1 of 4: all tables with their links and rules, then the indexes.
-- Every table starts with dc_. Row level security is on everywhere; file 3 says who may see and change what.
-- A list that people put in order themselves has a sort_order: the lowest number comes first.

-- Every agency is an organisation and never sees the rows of another one. The main tables say in organisation_id whose
-- row it is. The others belong to such a row: a comment to its task, a call to its lead.

-- Organisations

-- The function below reads tables that come later, so Postgres looks inside it only when it runs
set check_function_bodies = off;

-- The organisation of the person who is signed in. Null without access, and while the organisation is paused.
-- It stands here because organisation_id fills itself with it
create or replace function public.dc_current_organisation_id()
returns uuid
language sql
stable security definer
set search_path = public
as $$
  select o.id
  from public.dc_profiles p
  left join public.dc_team_members t on t.id = p.team_member_id
  left join public.dc_clients c on c.id = p.client_id and c.is_active
  join public.dc_organisations o on o.id = coalesce(t.organisation_id, c.organisation_id)
  where p.id = auth.uid() and o.is_active;
$$;

-- The agencies. Task keys are task_prefix with the next number, such as TASK-12. Only the owner of the app changes
-- task_prefix and is_active: false means paused
create table public.dc_organisations (
  id uuid primary key default gen_random_uuid(),
  organisation_name text not null check (btrim(organisation_name) <> ''),
  email text,
  phone text,
  whatsapp text,
  address text,
  working_hours text,
  logo_url text,
  task_prefix text not null default 'TASK',
  last_task_number integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.dc_organisations enable row level security;

-- The Meta and Google keys of an organisation. The server encrypts them
create table public.dc_organisation_keys (
  organisation_id uuid primary key default public.dc_current_organisation_id()
    references public.dc_organisations (id) on delete cascade,
  meta_key text,
  google_ads_key text,
  updated_at timestamptz not null default now()
);
alter table public.dc_organisation_keys enable row level security;

-- People and clients

-- The roles that admins make in Settings. permissions says what a role may do, such as {"tasks": {"read": "own"}}.
-- The one role of an organisation with is_admin may do everything
create table public.dc_roles (
  id uuid primary key default gen_random_uuid(),
  name text not null check (btrim(name) <> ''),
  is_admin boolean not null default false,
  permissions jsonb not null default '{}' check (jsonb_typeof(permissions) = 'object'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  organisation_id uuid not null default public.dc_current_organisation_id() references public.dc_organisations (id)
);
alter table public.dc_roles enable row level security;

-- Everyone who works at an agency. Without a role a person may do nothing yet
create table public.dc_team_members (
  id uuid primary key default gen_random_uuid(),
  member_name text not null,
  email text not null,
  mobile_number text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  on_leave boolean not null default false,
  role_id uuid references public.dc_roles (id) on delete restrict,
  organisation_id uuid not null default public.dc_current_organisation_id() references public.dc_organisations (id)
);
alter table public.dc_team_members enable row level security;

-- The clients of an agency
create table public.dc_clients (
  id uuid primary key default gen_random_uuid(),
  client_name text not null,
  mobile_number text,
  website_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  email text,
  is_active boolean not null default true,
  primary_contact_name text,
  secondary_contact_name text,
  secondary_mobile_number text,
  account_owner_id uuid references public.dc_team_members (id) on delete set null,
  source_lead_id uuid,
  services text[] not null default '{}',
  retainer_monthly numeric(12,2) check (retainer_monthly is null or retainer_monthly >= 0),
  contract_start date,
  renewal_date date,
  lifecycle text not null default 'active'
    check (lifecycle in ('onboarding', 'active', 'at_risk', 'paused', 'churned')),
  created_by uuid references public.dc_team_members (id) on delete set null,
  organisation_id uuid not null default public.dc_current_organisation_id() references public.dc_organisations (id)
);
alter table public.dc_clients enable row level security;

-- Links a login to a team member or a client. is_app_owner marks the owner of the app, who sees the list of all
-- organisations. Only SQL in the Supabase editor sets it
create table public.dc_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'user' check (role in ('user', 'team', 'client')),
  client_id uuid references public.dc_clients (id) on delete set null,
  team_member_id uuid references public.dc_team_members (id) on delete set null,
  is_app_owner boolean not null default false,
  check ((role = 'team') = (team_member_id is not null)),
  check ((role = 'client') = (client_id is not null))
);
alter table public.dc_profiles enable row level security;

-- Projects

-- Social media projects
create table public.dc_sm_projects (
  id uuid primary key default gen_random_uuid(),
  project_name text not null,
  client_id uuid not null references public.dc_clients (id) on delete restrict,
  socials jsonb not null default '{}',
  manager_id uuid not null references public.dc_team_members (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  is_active boolean not null default true,
  share_token text unique,
  start_date date,
  eta_date date,
  committed_single_posts integer not null default 0 check (committed_single_posts >= 0),
  committed_carousels integer not null default 0 check (committed_carousels >= 0),
  committed_reels integer not null default 0 check (committed_reels >= 0),
  committed_stories integer not null default 0 check (committed_stories >= 0),
  committed_videos integer not null default 0 check (committed_videos >= 0),
  created_by uuid references public.dc_team_members (id) on delete set null,
  organisation_id uuid not null default public.dc_current_organisation_id() references public.dc_organisations (id)
);
alter table public.dc_sm_projects enable row level security;

-- Who works on a social media project, and until when
create table public.dc_sm_project_team_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.dc_sm_projects (id) on delete cascade,
  member_id uuid not null references public.dc_team_members (id) on delete cascade,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.dc_sm_project_team_members enable row level security;

-- Website projects
create table public.dc_dev_projects (
  id uuid primary key default gen_random_uuid(),
  project_name text not null,
  client_id uuid not null references public.dc_clients (id) on delete restrict,
  manager_id uuid not null references public.dc_team_members (id) on delete restrict,
  description text,
  repo_url text,
  staging_url text,
  production_url text,
  start_date date,
  eta_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status text not null default 'active' check (status in ('active', 'inactive', 'completed')),
  created_by uuid references public.dc_team_members (id) on delete set null,
  organisation_id uuid not null default public.dc_current_organisation_id() references public.dc_organisations (id)
);
alter table public.dc_dev_projects enable row level security;

-- Who works on a website project, and until when
create table public.dc_dev_project_team_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.dc_dev_projects (id) on delete cascade,
  member_id uuid not null references public.dc_team_members (id) on delete cascade,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.dc_dev_project_team_members enable row level security;

-- All other projects
create table public.dc_other_projects (
  id uuid primary key default gen_random_uuid(),
  project_name text not null,
  client_id uuid not null references public.dc_clients (id) on delete restrict,
  manager_id uuid not null references public.dc_team_members (id) on delete restrict,
  description text,
  start_date date,
  eta_date date,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid references public.dc_team_members (id) on delete set null,
  organisation_id uuid not null default public.dc_current_organisation_id() references public.dc_organisations (id)
);
alter table public.dc_other_projects enable row level security;

-- Who works on another project, and until when
create table public.dc_other_project_team_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.dc_other_projects (id) on delete cascade,
  member_id uuid not null references public.dc_team_members (id) on delete cascade,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.dc_other_project_team_members enable row level security;

-- Production plans, posts and shoots

-- The plan for one shoot
create table public.dc_production_plans (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.dc_clients (id) on delete restrict,
  plan_name text not null,
  plan_description text,
  shoot_date date not null,
  reels_count integer not null default 0 check (reels_count >= 0),
  images_count integer not null default 0 check (images_count >= 0),
  carousels_count integer not null default 0 check (carousels_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  manager_id uuid references public.dc_team_members (id) on delete restrict,
  shoot_incharge_id uuid references public.dc_team_members (id) on delete restrict,
  share_token text unique,
  created_by uuid references public.dc_team_members (id) on delete set null,
  organisation_id uuid not null default public.dc_current_organisation_id() references public.dc_organisations (id)
);
alter table public.dc_production_plans enable row level security;

-- Who works on a plan, and until when
create table public.dc_production_plan_team_members (
  id uuid primary key default gen_random_uuid(),
  production_plan_id uuid not null references public.dc_production_plans (id) on delete cascade,
  member_id uuid not null references public.dc_team_members (id) on delete cascade,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.dc_production_plan_team_members enable row level security;

-- Posts in the content calendar
create table public.dc_posts (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.dc_sm_projects (id) on delete restrict,
  post_title text,
  socials text[],
  post_links jsonb not null default '{}',
  to_be_posted_date date not null,
  to_be_posted_time text not null,
  posted_date date,
  posted_time text,
  status text not null default 'editing'
    check (status in ('editing', 'sent_for_approval', 'changes_suggested', 'approved', 'scheduled', 'posted')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  post_type text not null default 'single_post'
    check (post_type in ('single_post', 'carousel', 'reel', 'story', 'video')),
  content_pillar text,
  context_description text,
  script text,
  reference_link text,
  shoot_date date,
  shoot_notes text,
  source_production_plan_item_id uuid,
  created_by uuid references public.dc_team_members (id) on delete set null,
  organisation_id uuid not null default public.dc_current_organisation_id() references public.dc_organisations (id)
);
alter table public.dc_posts enable row level security;

-- The contents of a plan. A finished one moves to the posts
create table public.dc_production_plan_items (
  id uuid primary key default gen_random_uuid(),
  production_plan_id uuid not null references public.dc_production_plans (id) on delete cascade,
  item_name text not null,
  script text,
  manager_approval text not null default 'pending'
    check (manager_approval in ('pending', 'approved', 'rejected')),
  shoot_incharge_approval text not null default 'pending'
    check (shoot_incharge_approval in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  reference_link text,
  client_approval text not null default 'pending'
    check (client_approval in ('pending', 'approved', 'rejected')),
  shoot_date date,
  context_description text,
  content_pillar text,
  shoot_completed boolean not null default false,
  shoot_notes text,
  post_type text not null default 'single_post'
    check (post_type in ('single_post', 'carousel', 'reel', 'story', 'video')),
  socials text[],
  moved_to_post_id uuid references public.dc_posts (id) on delete set null,
  sort_order integer not null default 0
);
alter table public.dc_production_plan_items enable row level security;

-- Posts that wait for the approval of a manager
create table public.dc_post_approval_requests (
  id uuid primary key default gen_random_uuid(),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  project_id uuid not null references public.dc_sm_projects (id) on delete restrict,
  requested_by_team_member_id uuid not null references public.dc_team_members (id) on delete cascade,
  reviewed_by_team_member_id uuid references public.dc_team_members (id) on delete set null,
  reviewed_at timestamptz,
  rejection_reason text,
  approved_post_id uuid references public.dc_posts (id) on delete set null,
  post_payload jsonb not null,
  created_at timestamptz not null default now(),
  organisation_id uuid not null default public.dc_current_organisation_id() references public.dc_organisations (id)
);
alter table public.dc_post_approval_requests enable row level security;

-- Booked shoots. Two shoots of an organisation need 30 minutes between them. The extension lets the rule compare ids
create extension if not exists btree_gist with schema extensions;
create table public.dc_shoot_bookings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.dc_clients (id) on delete restrict,
  production_plan_id uuid references public.dc_production_plans (id) on delete set null,
  shoot_date date not null,
  start_time time not null,
  end_time time not null,
  notes text,
  status text not null default 'booked' check (status in ('booked', 'completed', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  organisation_id uuid not null default public.dc_current_organisation_id() references public.dc_organisations (id),
  check (end_time > start_time),
  exclude using gist (
    organisation_id with =,
    tsrange(shoot_date + start_time, shoot_date + end_time + interval '30 minutes') with &&
  ) where (status <> 'cancelled')
);
alter table public.dc_shoot_bookings enable row level security;

-- Tasks

-- Tasks and subtasks. A subtask has a parent_id. Every task belongs to exactly one project
create table public.dc_tasks (
  id uuid primary key default gen_random_uuid(),
  sm_project_id uuid references public.dc_sm_projects (id) on delete cascade,
  title text not null,
  description text,
  created_by_team_member_id uuid not null references public.dc_team_members (id) on delete restrict,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'urgent')),
  status text not null default 'todo'
    check (status in ('todo', 'in_progress', 'in_review', 'waiting_on_client', 'blocked', 'done', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  dev_project_id uuid references public.dc_dev_projects (id) on delete cascade,
  other_project_id uuid references public.dc_other_projects (id) on delete cascade,
  key text not null,
  parent_id uuid references public.dc_tasks (id) on delete cascade,
  type text not null default 'other'
    check (type in ('design', 'video_edit', 'copy', 'ads', 'posting', 'report', 'meeting', 'admin', 'other')),
  reviewer_id uuid references public.dc_team_members (id) on delete set null,
  due_at timestamptz not null,
  due_has_time boolean not null default true,
  blocked_reason text,
  waiting_note text,
  client_visible boolean not null default false,
  started_at timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz,
  reopened_count integer not null default 0,
  version integer not null default 1,
  organisation_id uuid not null default public.dc_current_organisation_id() references public.dc_organisations (id),
  check (num_nonnulls(sm_project_id, dev_project_id, other_project_id) = 1),
  unique (organisation_id, key)
);
alter table public.dc_tasks enable row level security;

-- Who does a task
create table public.dc_task_assignees (
  task_id uuid not null references public.dc_tasks (id) on delete cascade,
  team_member_id uuid not null references public.dc_team_members (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (task_id, team_member_id)
);
alter table public.dc_task_assignees enable row level security;

-- Who follows a task
create table public.dc_task_followers (
  task_id uuid not null references public.dc_tasks (id) on delete cascade,
  team_member_id uuid not null references public.dc_team_members (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (task_id, team_member_id)
);
alter table public.dc_task_followers enable row level security;

-- Which task waits for which other task
create table public.dc_task_dependencies (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.dc_tasks (id) on delete cascade,
  depends_on_id uuid not null references public.dc_tasks (id) on delete cascade,
  created_at timestamptz not null default now(),
  created_by uuid references public.dc_team_members (id) on delete set null,
  check (task_id <> depends_on_id),
  unique (task_id, depends_on_id)
);
alter table public.dc_task_dependencies enable row level security;

-- The private checklist of a person on a task
create table public.dc_task_checklist_items (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.dc_tasks (id) on delete cascade,
  title text not null check ((char_length(btrim(title)) >= 1) and (char_length(btrim(title)) <= 300)),
  is_done boolean not null default false,
  sort_order double precision not null default 0,
  done_by uuid references public.dc_team_members (id) on delete set null,
  done_at timestamptz,
  created_at timestamptz not null default now(),
  created_by uuid references public.dc_team_members (id) on delete set null
);
alter table public.dc_task_checklist_items enable row level security;

-- Comments on a task
create table public.dc_task_comments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.dc_tasks (id) on delete cascade,
  author_team_member_id uuid references public.dc_team_members (id) on delete restrict,
  body text not null,
  created_at timestamptz not null default now(),
  author_client_id uuid references public.dc_clients (id) on delete restrict,
  mentioned_team_member_ids uuid[] not null default '{}',
  mentioned_client_ids uuid[] not null default '{}',
  parent_comment_id uuid references public.dc_task_comments (id) on delete cascade,
  edited_at timestamptz,
  deleted_at timestamptz,
  check ((author_team_member_id is not null and author_client_id is null) or (author_team_member_id is null and author_client_id is not null))
);
alter table public.dc_task_comments enable row level security;

-- The files on a task. The file itself is in the storage bucket task-files, named <organisation id>/<id of this row>.
-- It stays when the person who added it is deleted
create table public.dc_task_files (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.dc_tasks (id) on delete cascade,
  file_name text not null,
  size_bytes integer not null,
  author_team_member_id uuid references public.dc_team_members (id) on delete set null,
  author_client_id uuid references public.dc_clients (id) on delete set null,
  created_at timestamptz not null default now(),
  check (num_nonnulls(author_team_member_id, author_client_id) <= 1)
);
alter table public.dc_task_files enable row level security;

-- Until when a person has read the comments of a task
create table public.dc_task_comment_reads (
  task_id uuid not null references public.dc_tasks (id) on delete cascade,
  team_member_id uuid not null references public.dc_team_members (id) on delete cascade,
  last_read_at timestamptz not null default now(),
  primary key (task_id, team_member_id)
);
alter table public.dc_task_comment_reads enable row level security;

-- The history of a task
create table public.dc_task_activity (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.dc_tasks (id) on delete cascade,
  actor_id uuid references public.dc_team_members (id) on delete set null,
  action text not null,
  field text,
  old_value text,
  new_value text,
  created_at timestamptz not null default now()
);
alter table public.dc_task_activity enable row level security;

-- Saved filters of the task list
create table public.dc_task_saved_views (
  id uuid primary key default gen_random_uuid(),
  team_member_id uuid not null references public.dc_team_members (id) on delete cascade,
  name text not null check ((char_length(btrim(name)) >= 1) and (char_length(btrim(name)) <= 60)),
  query text not null default '',
  shared boolean not null default false,
  created_at timestamptz not null default now(),
  organisation_id uuid not null default public.dc_current_organisation_id() references public.dc_organisations (id)
);
alter table public.dc_task_saved_views enable row level security;

-- The private to-do list of a person
create table public.dc_team_todos (
  id uuid primary key default gen_random_uuid(),
  team_member_id uuid not null references public.dc_team_members (id) on delete cascade,
  title text not null,
  description text,
  eta_date date not null,
  eta_time text not null,
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.dc_team_todos enable row level security;

-- Leads

-- Possible clients
create table public.dc_leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company text,
  email text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  industry text,
  tags text[] not null default '{}',
  stage text not null default 'new'
    check (stage in (
      'new', 'attempting', 'contacted', 'nurture', 'qualified', 'meeting', 'proposal_sent',
      'negotiation', 'won', 'lost', 'junk')),
  owner_id uuid references public.dc_team_members (id) on delete restrict,
  next_follow_up_at timestamptz,
  lost_reason text,
  lost_note text,
  service_interest text[] not null default '{}',
  expected_value_monthly numeric(12,2) check (expected_value_monthly is null or expected_value_monthly >= 0),
  city text,
  source text,
  campaign text,
  phone_e164 text,
  first_contacted_at timestamptz,
  converted_client_id uuid references public.dc_clients (id) on delete set null,
  converted_at timestamptz,
  created_by uuid references public.dc_team_members (id) on delete set null,
  stage_changed_at timestamptz not null default now(),
  last_activity_at timestamptz,
  deleted_at timestamptz,
  deleted_by uuid references public.dc_team_members (id) on delete set null,
  website text,
  deal_type text not null default 'retainer' check (deal_type in ('retainer', 'one_time')),
  source_detail text
    check (source_detail is null or source_detail in (
      'website_contact_page', 'website_contact_popup', 'website_enquiry_popup',
      'website_growth_audit_page', 'website_growth_audit_popup', 'website_quote_form',
      'website_quote_popup')),
  source_url text,
  organisation_id uuid not null default public.dc_current_organisation_id() references public.dc_organisations (id)
);
alter table public.dc_leads enable row level security;

-- Notes on a lead
create table public.dc_lead_notes (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.dc_leads (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  author_id uuid references public.dc_team_members (id) on delete set null
);
alter table public.dc_lead_notes enable row level security;

-- When to contact a lead again
create table public.dc_lead_follow_ups (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.dc_leads (id) on delete cascade,
  follow_up_date date not null,
  follow_up_time text not null default '',
  status text not null default 'pending' check (status in ('pending', 'didnt_respond', 'done')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  note text,
  due_at timestamptz,
  outcome text
    check (outcome in ('connected', 'no_answer', 'busy_call_back', 'wrong_number', 'not_interested')),
  owner_id uuid references public.dc_team_members (id) on delete set null,
  completed_at timestamptz
);
alter table public.dc_lead_follow_ups enable row level security;

-- To-dos for a lead
create table public.dc_lead_tasks (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.dc_leads (id) on delete cascade,
  title text not null,
  description text,
  priority text not null check (priority in ('low', 'medium', 'high')),
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  eta_date date not null,
  eta_time text not null,
  owner_id uuid references public.dc_team_members (id) on delete set null,
  created_by uuid references public.dc_team_members (id) on delete set null,
  outcome text,
  completed_at timestamptz
);
alter table public.dc_lead_tasks enable row level security;

-- Meetings with a lead
create table public.dc_lead_meetings (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.dc_leads (id) on delete cascade,
  title text not null,
  description text,
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed')),
  from_date date not null,
  from_time text not null,
  to_date date not null,
  to_time text not null,
  venue text not null check (venue in ('client_location', 'in_office', 'online')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  owner_id uuid references public.dc_team_members (id) on delete set null,
  created_by uuid references public.dc_team_members (id) on delete set null,
  attendee_ids uuid[] not null default '{}',
  meeting_link text,
  outcome text,
  completed_at timestamptz
);
alter table public.dc_lead_meetings enable row level security;

-- Calls with a lead
create table public.dc_lead_calls (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.dc_leads (id) on delete cascade,
  title text not null,
  description text,
  status text not null default 'pending' check (status in ('pending', 'in_progress', 'completed')),
  start_date date not null,
  start_time text not null,
  duration_minutes integer not null check (duration_minutes > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  owner_id uuid references public.dc_team_members (id) on delete set null,
  created_by uuid references public.dc_team_members (id) on delete set null,
  outcome text,
  completed_at timestamptz
);
alter table public.dc_lead_calls enable row level security;

-- Every change of the stage of a lead
create table public.dc_lead_stage_history (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.dc_leads (id) on delete cascade,
  from_stage text,
  to_stage text not null,
  changed_by uuid references public.dc_team_members (id) on delete set null,
  changed_at timestamptz not null default now(),
  note text
);
alter table public.dc_lead_stage_history enable row level security;

-- The leads that a team member marked with a star, for themselves only
create table public.dc_lead_stars (
  lead_id uuid not null references public.dc_leads (id) on delete cascade,
  team_member_id uuid not null references public.dc_team_members (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (lead_id, team_member_id)
);
alter table public.dc_lead_stars enable row level security;

-- Who gets a new lead. The first active rule that fits decides
create table public.dc_assignment_rules (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  conditions jsonb not null default '{}',
  strategy text not null check (strategy in ('round_robin', 'fixed')),
  member_ids uuid[] not null default '{}',
  rr_pointer integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  sort_order integer not null default 0,
  organisation_id uuid not null default public.dc_current_organisation_id() references public.dc_organisations (id)
);
alter table public.dc_assignment_rules enable row level security;

-- The choices in the lead form, such as sources and cities
create table public.dc_crm_picklists (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('source', 'industry', 'service', 'city', 'lost_reason')),
  key text not null,
  label text not null,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  category text,
  organisation_id uuid not null default public.dc_current_organisation_id() references public.dc_organisations (id),
  unique (organisation_id, type, key)
);
alter table public.dc_crm_picklists enable row level security;

-- The settings of the CRM, one row for each organisation
create table public.dc_crm_settings (
  stage_config jsonb not null default '[]',
  fallback_owner_id uuid references public.dc_team_members (id) on delete set null,
  follow_up_offset_days integer not null default 1
    check (follow_up_offset_days >= 0 and follow_up_offset_days <= 30),
  no_answer_nudge_attempts integer not null default 3
    check (no_answer_nudge_attempts >= 1 and no_answer_nudge_attempts <= 10),
  updated_at timestamptz not null default now(),
  cold_after_days integer not null default 14 check (cold_after_days >= 1 and cold_after_days <= 90),
  organisation_id uuid primary key default public.dc_current_organisation_id() references public.dc_organisations (id),
  -- The public form that makes leads, at /form/<form_token>. A new token makes the old link stop working
  is_form_on boolean not null default false,
  form_token text not null default (gen_random_uuid())::text unique
);
alter table public.dc_crm_settings enable row level security;

-- Saved filters of the lead list
create table public.dc_crm_saved_views (
  id uuid primary key default gen_random_uuid(),
  team_member_id uuid not null references public.dc_team_members (id) on delete cascade,
  name text not null,
  query text not null default '',
  created_at timestamptz not null default now()
);
alter table public.dc_crm_saved_views enable row level security;

-- What a person chose for the lead list
create table public.dc_crm_user_preferences (
  team_member_id uuid primary key references public.dc_team_members (id) on delete cascade,
  lead_columns text[] not null default '{}',
  updated_at timestamptz not null default now()
);
alter table public.dc_crm_user_preferences enable row level security;

-- Growth

-- Connected Meta and Google ad accounts
create table public.dc_growth_ad_accounts (
  id uuid primary key default gen_random_uuid(),
  account_name text not null,
  ad_account_id text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  currency_code text not null default 'INR',
  client_id uuid references public.dc_clients (id) on delete set null,
  platform text not null default 'meta_ads' check (platform in ('meta_ads', 'google_ads')),
  manager_id text,
  last_synced_at timestamptz,
  organisation_id uuid not null default public.dc_current_organisation_id() references public.dc_organisations (id)
);
alter table public.dc_growth_ad_accounts enable row level security;

-- Ad sets
create table public.dc_growth_adsets (
  id bigint generated by default as identity primary key,
  ad_account_id uuid not null references public.dc_growth_ad_accounts (id) on delete cascade,
  campaign_id text not null,
  adset_id text not null,
  adset_name text not null,
  performance_goal text,
  location_summary text,
  age_summary text,
  custom_targeting_summary text,
  detailed_targeting_summary text,
  placements_summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status text not null default 'Active' check (status in ('Active', 'Paused', 'Completed')),
  unique (ad_account_id, adset_id)
);
alter table public.dc_growth_adsets enable row level security;

-- Ads
create table public.dc_growth_ads (
  id bigint generated by default as identity primary key,
  ad_account_id uuid not null references public.dc_growth_ad_accounts (id) on delete cascade,
  campaign_id text not null,
  adset_id text not null,
  ad_id text not null,
  ad_name text not null,
  thumbnail_url text,
  primary_text text,
  headline text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status text not null default 'Active' check (status in ('Active', 'Paused', 'Completed')),
  unique (ad_account_id, ad_id)
);
alter table public.dc_growth_ads enable row level security;

-- The numbers of a campaign per day
create table public.dc_growth_campaign_daily_metrics (
  id bigint generated by default as identity primary key,
  ad_account_id uuid not null references public.dc_growth_ad_accounts (id) on delete cascade,
  campaign_id text not null,
  campaign_name text not null,
  status text not null check (status in ('Active', 'Paused', 'Completed')),
  metric_date date not null,
  spend numeric(14,2) not null default 0,
  impressions integer not null default 0,
  clicks integer not null default 0,
  conversions integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  objective text,
  reach integer not null default 0,
  cpm numeric(14,2) not null default 0,
  frequency numeric(8,2) not null default 0,
  conversion_value numeric(14,2) not null default 0,
  unique (ad_account_id, campaign_id, metric_date)
);
alter table public.dc_growth_campaign_daily_metrics enable row level security;

-- The numbers of an ad set per day
create table public.dc_growth_adset_daily_metrics (
  id bigint generated by default as identity primary key,
  ad_account_id uuid not null references public.dc_growth_ad_accounts (id) on delete cascade,
  campaign_id text not null,
  adset_id text not null,
  adset_name text not null,
  metric_date date not null,
  spend numeric(14,2) not null default 0,
  impressions integer not null default 0,
  reach integer not null default 0,
  clicks integer not null default 0,
  cpm numeric(14,2) not null default 0,
  frequency numeric(14,2) not null default 0,
  conversions integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (ad_account_id, adset_id, metric_date)
);
alter table public.dc_growth_adset_daily_metrics enable row level security;

-- The numbers of an ad per day
create table public.dc_growth_ad_daily_metrics (
  id bigint generated by default as identity primary key,
  ad_account_id uuid not null references public.dc_growth_ad_accounts (id) on delete cascade,
  campaign_id text not null,
  adset_id text not null,
  ad_id text not null,
  ad_name text not null,
  metric_date date not null,
  spend numeric(14,2) not null default 0,
  impressions integer not null default 0,
  reach integer not null default 0,
  clicks integer not null default 0,
  cpm numeric(14,2) not null default 0,
  frequency numeric(14,2) not null default 0,
  conversions integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (ad_account_id, ad_id, metric_date)
);
alter table public.dc_growth_ad_daily_metrics enable row level security;

-- The goal numbers of a campaign or an ad set
create table public.dc_growth_benchmarks (
  id uuid primary key default gen_random_uuid(),
  ad_account_id uuid not null references public.dc_growth_ad_accounts (id) on delete cascade,
  level text not null check (level in ('campaign', 'adset')),
  item_id text not null,
  campaign_id text not null,
  mode text not null check (mode in ('auto', 'manual', 'client_target')),
  method text check (method in ('top3', 'best', 'p80') or method is null),
  window_days integer,
  lookback_days integer,
  min_results integer,
  "values" jsonb not null default '{}',
  locked_kpis text[] not null default '{}',
  edited_kpis text[] not null default '{}',
  best_windows daterange[] not null default '{}',
  reason text,
  agreed_with text,
  agreed_on date,
  status text not null default 'active' check (status in ('active', 'pending', 'superseded', 'rejected')),
  auto_advance boolean not null default false,
  suggest_updates boolean not null default true,
  needs_review boolean not null default false,
  new_best_dismissed_until date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.dc_growth_benchmarks enable row level security;

-- Connected Instagram and Facebook accounts
create table public.dc_growth_organic_accounts (
  id uuid primary key default gen_random_uuid(),
  platform text not null check (platform in ('instagram', 'facebook')),
  account_name text not null,
  account_id text not null,
  followers integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  client_id uuid references public.dc_clients (id) on delete set null,
  last_synced_at timestamptz,
  organisation_id uuid not null default public.dc_current_organisation_id() references public.dc_organisations (id)
);
alter table public.dc_growth_organic_accounts enable row level security;

-- The Instagram profile of a connected account
create table public.dc_growth_organic_profiles (
  id uuid primary key default gen_random_uuid(),
  instagram_id text not null,
  username text not null,
  followers_count integer not null default 0,
  organic_account_id uuid references public.dc_growth_organic_accounts (id) on delete cascade unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.dc_growth_organic_profiles enable row level security;

-- Instagram posts with their numbers. account_id is the profile
create table public.dc_growth_organic_posts (
  id bigint generated by default as identity primary key,
  account_id uuid not null references public.dc_growth_organic_profiles (id) on delete cascade,
  post_id text not null,
  caption text not null default '',
  media_type text not null check (media_type in ('REEL', 'IMAGE', 'CAROUSEL', 'VIDEO')),
  created_at timestamptz not null,
  reach integer not null default 0,
  impressions integer not null default 0,
  likes integer not null default 0,
  comments integer not null default 0,
  saves integer not null default 0,
  shares integer not null default 0,
  reposts integer not null default 0,
  post_thumbnail text,
  unique (account_id, post_id)
);
alter table public.dc_growth_organic_posts enable row level security;

-- New Instagram followers per day. account_id is the profile
create table public.dc_growth_organic_daily_followers (
  id bigint generated by default as identity primary key,
  account_id uuid not null references public.dc_growth_organic_profiles (id) on delete cascade,
  date date not null,
  followers_gained integer not null default 0,
  unique (account_id, date)
);
alter table public.dc_growth_organic_daily_followers enable row level security;

-- Notifications

-- What is new for a team member or a client: one row for each event and person. Triggers write them (file 2).
-- Without an actor nobody did it, such as a lead from the website. The text of a comment is read from the comment
create table public.dc_notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid references public.dc_team_members (id) on delete cascade,
  type text not null
    check (type in (
      'mention', 'reply', 'task_assigned', 'review_requested', 'changes_requested', 'task_blocked',
      'task_unblocked', 'task_due', 'lead_assigned', 'plan_assigned', 'plan_approved', 'content_rejected',
      'shoot_booked', 'shoot_moved', 'shoot_cancelled', 'shoot_completed', 'approval_needed', 'comment')),
  actor_team_member_id uuid references public.dc_team_members (id) on delete cascade,
  actor_client_id uuid references public.dc_clients (id) on delete cascade,
  task_id uuid references public.dc_tasks (id) on delete cascade,
  comment_id uuid references public.dc_task_comments (id) on delete cascade,
  lead_id uuid references public.dc_leads (id) on delete cascade,
  text text,
  count integer not null default 1 check (count >= 1),
  read_at timestamptz,
  created_at timestamptz not null default now(),
  production_plan_id uuid references public.dc_production_plans (id) on delete cascade,
  shoot_booking_id uuid references public.dc_shoot_bookings (id) on delete cascade,
  recipient_client_id uuid references public.dc_clients (id) on delete cascade,
  -- Each is about one thing. Only many leads at once name none
  check (num_nonnulls(task_id, lead_id, production_plan_id, shoot_booking_id) = 1 or (type = 'lead_assigned' and task_id is null)),
  -- For one team member or one client
  check (num_nonnulls(recipient_id, recipient_client_id) = 1),
  -- Nobody hears twice about one comment, or about one change of a task
  unique (comment_id, recipient_id),
  unique (recipient_id, type, task_id, created_at)
);
alter table public.dc_notifications enable row level security;

-- History

-- Who changed what on leads and clients
create table public.dc_audit_log (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id uuid,
  field text not null,
  old_value text,
  new_value text,
  actor_id uuid references public.dc_team_members (id) on delete set null,
  created_at timestamptz not null default now(),
  organisation_id uuid not null default public.dc_current_organisation_id() references public.dc_organisations (id)
);
alter table public.dc_audit_log enable row level security;

-- Links between two tables that point to each other, so they come last
alter table public.dc_clients add foreign key (source_lead_id) references public.dc_leads (id) on delete set null;
alter table public.dc_posts add foreign key (source_production_plan_item_id) references public.dc_production_plan_items (id) on delete set null;

-- Indexes: only for lookups that the app or the access rules really do. For organisation_id, a unique index that starts
-- with it is enough

create unique index on public.dc_roles (organisation_id, lower(trim(name)));
create unique index on public.dc_roles (organisation_id) where (is_admin);
create unique index on public.dc_team_members (lower(trim(email)));
create index on public.dc_team_members (role_id);
create unique index on public.dc_clients (lower(trim(email))) where (email is not null);
create index on public.dc_sm_projects (client_id);
create index on public.dc_sm_projects (manager_id);
create index on public.dc_sm_projects (created_by);
create unique index on public.dc_sm_project_team_members (project_id, member_id) where ended_at is null;
create index on public.dc_sm_project_team_members (member_id);
create index on public.dc_dev_projects (client_id);
create index on public.dc_dev_projects (manager_id);
create index on public.dc_dev_projects (created_by);
create unique index on public.dc_dev_project_team_members (project_id, member_id) where ended_at is null;
create index on public.dc_dev_project_team_members (member_id);
create index on public.dc_other_projects (client_id);
create index on public.dc_other_projects (manager_id);
create index on public.dc_other_projects (created_by);
create unique index on public.dc_other_project_team_members (project_id, member_id) where ended_at is null;
create index on public.dc_other_project_team_members (member_id);
create unique index on public.dc_production_plan_team_members (production_plan_id, member_id) where ended_at is null;
create index on public.dc_production_plan_team_members (member_id);
create index on public.dc_posts (source_production_plan_item_id);
create index on public.dc_posts (project_id, to_be_posted_date);
create index on public.dc_production_plan_items (production_plan_id);
create index on public.dc_shoot_bookings (client_id);
create index on public.dc_shoot_bookings (shoot_date);
create index on public.dc_tasks (created_by_team_member_id);
create index on public.dc_tasks (other_project_id);
create index on public.dc_tasks (parent_id);
create index on public.dc_tasks (sm_project_id);
create index on public.dc_tasks (status, due_at);
create index on public.dc_tasks (dev_project_id);
create index on public.dc_task_assignees (team_member_id);
create index on public.dc_task_followers (team_member_id);
create index on public.dc_task_dependencies (depends_on_id);
create index on public.dc_task_checklist_items (task_id, sort_order);
create index on public.dc_task_comments (author_client_id);
create index on public.dc_task_comments (author_team_member_id);
create index on public.dc_task_comments (parent_comment_id);
create index on public.dc_task_comments (task_id);
create index on public.dc_task_files (author_client_id);
create index on public.dc_task_files (author_team_member_id);
create index on public.dc_task_files (task_id);
create index on public.dc_task_activity (task_id, created_at);
create index on public.dc_task_saved_views (team_member_id);
create index on public.dc_leads (created_at desc);
create index on public.dc_leads (lower(email));
create index on public.dc_leads (next_follow_up_at);
create index on public.dc_leads (owner_id, stage);
create index on public.dc_leads (phone_e164);
create index on public.dc_leads (created_at desc) where (source_detail is not null);
create index on public.dc_lead_notes (lead_id, created_at);
create index on public.dc_lead_follow_ups (follow_up_date);
create index on public.dc_lead_follow_ups (status, due_at);
create index on public.dc_lead_follow_ups (lead_id);
create index on public.dc_lead_tasks (lead_id);
create index on public.dc_lead_meetings (lead_id);
create index on public.dc_lead_calls (lead_id);
create index on public.dc_lead_stage_history (lead_id, changed_at);
create index on public.dc_lead_stage_history (to_stage, changed_at);
create index on public.dc_crm_saved_views (team_member_id);
create index on public.dc_growth_ad_accounts (client_id);
create unique index on public.dc_growth_ad_accounts (organisation_id, platform, ad_account_id);
create index on public.dc_growth_adsets (ad_account_id, campaign_id);
create index on public.dc_growth_ads (ad_account_id, adset_id);
create index on public.dc_growth_campaign_daily_metrics (ad_account_id, metric_date desc);
create index on public.dc_growth_adset_daily_metrics (ad_account_id, metric_date desc);
create index on public.dc_growth_adset_daily_metrics (ad_account_id, campaign_id, metric_date desc);
create index on public.dc_growth_ad_daily_metrics (ad_account_id, metric_date desc);
create index on public.dc_growth_ad_daily_metrics (ad_account_id, adset_id, metric_date desc);
create unique index on public.dc_growth_benchmarks (ad_account_id, level, item_id) where status = 'active';
create index on public.dc_growth_benchmarks (ad_account_id, level, item_id, created_at desc);
create index on public.dc_growth_organic_accounts (client_id);
create unique index on public.dc_growth_organic_accounts (organisation_id, platform, account_id);
create index on public.dc_growth_organic_posts (account_id, created_at desc);
create index on public.dc_notifications (recipient_id, created_at desc);
create index on public.dc_notifications (recipient_id) where (read_at is null);
create index on public.dc_notifications (recipient_client_id, created_at desc);
create index on public.dc_audit_log (actor_id, created_at desc);
create index on public.dc_audit_log (created_at desc);
create index on public.dc_audit_log (entity_type, entity_id, created_at desc);
create index on public.dc_team_members (organisation_id);
create index on public.dc_clients (organisation_id);
create index on public.dc_sm_projects (organisation_id);
create index on public.dc_dev_projects (organisation_id);
create index on public.dc_other_projects (organisation_id);
create index on public.dc_production_plans (organisation_id);
create index on public.dc_posts (organisation_id);
create index on public.dc_post_approval_requests (organisation_id);
create index on public.dc_shoot_bookings (organisation_id);
create index on public.dc_task_saved_views (organisation_id);
create index on public.dc_leads (organisation_id);
create index on public.dc_assignment_rules (organisation_id);
create index on public.dc_audit_log (organisation_id);

-- Storage. Files on tasks are private. The logos are public, because shared pages and reports show them without a login

insert into storage.buckets (id, name, public)
values ('task-files', 'task-files', false), ('organisation-logos', 'organisation-logos', true)
on conflict (id) do update set public = excluded.public;
