-- Copy everything from the old tables into the new dc_ tables. Runs once, after the migrations 001 to 004.
-- The old tables are only read.

-- Nobody can save in the old tables while the copy runs
set local lock_timeout = '10s';
lock table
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
in share mode;

-- The starting data of 004 makes room for the real settings and choices
delete from public.dc_crm_picklists;
delete from public.dc_crm_settings;

-- Stop when someone saved in a new table already, for example a lead from the website.
-- Triggers are off during the copy, so no history lines or notifications are made and every date stays as it is
do $$
declare
  new_table text;
  has_rows boolean;
begin
  for new_table in select tablename from pg_tables where schemaname = 'public' and tablename like 'dc\_%' loop
    execute format('select exists (select 1 from public.%I)', new_table) into has_rows;
    if has_rows then
      raise exception 'There are rows in % already. Nothing was copied.', new_table;
    end if;
    execute format('alter table public.%I disable trigger user', new_table);
  end loop;
end;
$$;

insert into public.dc_team_members (
  id, member_name, email, mobile_number, team_role, created_at, updated_at, on_leave
)
select
  id, member_name, email, mobile_number, team_role, created_at, updated_at, on_leave
from public.team_members;

insert into public.dc_clients (
  id, client_name, mobile_number, website_name, created_at, updated_at, email, is_active,
  primary_contact_name, secondary_contact_name, secondary_mobile_number, account_owner_id, services,
  retainer_monthly, contract_start, renewal_date, lifecycle
)
select
  id, client_name, mobile_number, website_name, created_at, updated_at, email, is_active,
  primary_contact_name, secondary_contact_name, secondary_mobile_number, account_owner_id, services,
  retainer_monthly, contract_start, renewal_date, lifecycle
from public.clients;

insert into public.dc_profiles (
  id, role, client_id, team_member_id
)
select
  id, role, client_id, team_member_id
from public.profiles;

insert into public.dc_sm_projects (
  id, project_name, client_id, socials, manager_id, created_at, updated_at, is_active, share_token,
  start_date, eta_date, committed_single_posts, committed_carousels, committed_reels,
  committed_stories, committed_videos
)
select
  id, project_name, client_id, socials, manager_id, created_at, updated_at, is_active, share_token,
  start_date, eta_date, committed_single_posts, committed_carousels, committed_reels,
  committed_stories, committed_videos
from public.sm_projects;

insert into public.dc_sm_project_team_members (
  id, project_id, member_id, started_at, ended_at, created_at, updated_at
)
select
  id, project_id, member_id, started_at, ended_at, created_at, updated_at
from public.sm_project_team_members;

insert into public.dc_dev_projects (
  id, project_name, client_id, manager_id, description, repo_url, staging_url, production_url,
  start_date, eta_date, created_at, updated_at, status
)
select
  id, project_name, client_id, manager_id, description, repo_url, staging_url, production_url,
  start_date, eta_date, created_at, updated_at, status
from public.dev_projects;

insert into public.dc_dev_project_team_members (
  id, project_id, member_id, started_at, ended_at, created_at, updated_at
)
select
  id, project_id, member_id, started_at, ended_at, created_at, updated_at
from public.dev_project_team_members;

insert into public.dc_other_projects (
  id, project_name, client_id, manager_id, description, start_date, eta_date, is_active, created_at,
  updated_at
)
select
  id, project_name, client_id, manager_id, description, start_date, eta_date, is_active, created_at,
  updated_at
from public.other_projects;

insert into public.dc_other_project_team_members (
  id, project_id, member_id, started_at, ended_at, created_at, updated_at
)
select
  id, project_id, member_id, started_at, ended_at, created_at, updated_at
from public.other_project_team_members;

insert into public.dc_project_messages (
  id, sm_project_id, author_team_member_id, author_client_id, body, mentioned_team_member_ids,
  mentioned_client_ids, created_at
)
select
  id, sm_project_id, author_team_member_id, author_client_id, body, mentioned_team_member_ids,
  mentioned_client_ids, created_at
from public.project_messages;

insert into public.dc_production_plans (
  id, client_id, plan_name, plan_description, shoot_date, reels_count, images_count, carousels_count,
  created_at, updated_at, manager_id, shoot_incharge_id, share_token
)
select
  id, client_id, plan_name, plan_description, shoot_date, reels_count, images_count, carousels_count,
  created_at, updated_at, manager_id, shoot_incharge_id, share_token
from public.production_plans;

insert into public.dc_production_plan_team_members (
  id, production_plan_id, member_id, started_at, ended_at, created_at, updated_at
)
select
  id, production_plan_id, member_id, started_at, ended_at, created_at, updated_at
from public.production_plan_team_members;

insert into public.dc_posts (
  id, project_id, post_title, socials, post_links, to_be_posted_date, to_be_posted_time, posted_date,
  posted_time, status, created_at, updated_at, post_type, content_pillar, context_description, script,
  reference_link, shoot_date, shoot_notes
)
select
  id, project_id, post_title, socials, post_links, to_be_posted_date, to_be_posted_time, posted_date,
  posted_time, status, created_at, updated_at, post_type, content_pillar, context_description, script,
  reference_link, shoot_date, shoot_notes
from public.posts;

insert into public.dc_production_plan_items (
  id, production_plan_id, item_name, script, manager_approval, shoot_incharge_approval, created_at,
  updated_at, reference_link, client_approval, shoot_date, context_description, content_pillar,
  shoot_completed, shoot_notes, post_type, socials, moved_to_post_id
)
select
  id, production_plan_id, item_name, script, manager_approval, shoot_incharge_approval, created_at,
  updated_at, reference_link, client_approval, shoot_date, context_description, content_pillar,
  shoot_completed, shoot_notes, post_type, socials, moved_to_post_id
from public.production_plan_items;

insert into public.dc_post_approval_requests (
  id, status, project_id, requested_by_team_member_id, reviewed_by_team_member_id, reviewed_at,
  rejection_reason, approved_post_id, post_payload, created_at
)
select
  id, status, project_id, requested_by_team_member_id, reviewed_by_team_member_id, reviewed_at,
  rejection_reason, approved_post_id, post_payload, created_at
from public.post_approval_requests;

insert into public.dc_shoot_bookings (
  id, client_id, production_plan_id, shoot_date, start_time, end_time, notes, status, created_at,
  updated_at
)
select
  id, client_id, production_plan_id, shoot_date, start_time, end_time, notes, status, created_at,
  updated_at
from public.shoot_bookings;

insert into public.dc_tasks (
  id, sm_project_id, title, description, created_by_team_member_id, priority, status, created_at,
  updated_at, dev_project_id, other_project_id, key, parent_id, type, reviewer_id, due_at,
  due_has_time, blocked_reason, waiting_note, client_visible, started_at, completed_at, cancelled_at,
  reopened_count, version
)
select
  id, sm_project_id, title, description, created_by_team_member_id, priority, status, created_at,
  updated_at, dev_project_id, other_project_id, key, parent_id, type, reviewer_id, due_at,
  due_has_time, blocked_reason, waiting_note, client_visible, started_at, completed_at, cancelled_at,
  reopened_count, version
from public.tasks;

-- Everyone from the old list, and the person who was only on the task itself
insert into public.dc_task_assignees (task_id, team_member_id, created_at)
select task_id, team_member_id, min(created_at)
from (
  select task_id, team_member_id, created_at from public.task_assignees where team_member_id is not null
  union all
  select t.id, t.assigned_to_team_member_id, t.created_at from public.tasks t
  where t.assigned_to_team_member_id is not null
    and not exists (select 1 from public.task_assignees a where a.task_id = t.id and a.team_member_id is not null)
) people
group by task_id, team_member_id;

insert into public.dc_task_followers (
  task_id, team_member_id, created_at
)
select
  task_id, team_member_id, created_at
from public.task_followers;

insert into public.dc_task_dependencies (
  id, task_id, depends_on_id, created_at, created_by
)
select
  id, task_id, depends_on_id, created_at, created_by
from public.task_dependencies;

insert into public.dc_task_checklist_items (
  id, task_id, title, is_done, sort_order, done_by, done_at, created_at, created_by
)
select
  id, task_id, title, is_done, sort_order, done_by, done_at, created_at, created_by
from public.task_checklist_items;

insert into public.dc_task_comments (
  id, task_id, author_team_member_id, body, created_at, author_client_id, mentioned_team_member_ids,
  mentioned_client_ids, parent_comment_id, edited_at, deleted_at
)
select
  id, task_id, author_team_member_id, body, created_at, author_client_id, mentioned_team_member_ids,
  mentioned_client_ids, parent_comment_id, edited_at, deleted_at
from public.task_comments;

insert into public.dc_task_comment_reads (
  task_id, team_member_id, last_read_at
)
select
  task_id, team_member_id, last_read_at
from public.task_comment_reads;

insert into public.dc_task_attachments (
  id, task_id, comment_id, storage_path, file_name, mime_type, size_bytes, uploaded_by, created_at,
  deleted_at
)
select
  id, task_id, comment_id, storage_path, file_name, mime_type, size_bytes, uploaded_by, created_at,
  deleted_at
from public.task_attachments;

insert into public.dc_task_activity (
  id, task_id, actor_id, action, field, old_value, new_value, created_at
)
select
  id, task_id, actor_id, action, field, old_value, new_value, created_at
from public.task_activity;

insert into public.dc_task_saved_views (
  id, team_member_id, name, query, shared, created_at
)
select
  id, team_member_id, name, query, shared, created_at
from public.task_saved_views;

insert into public.dc_team_todos (
  id, team_member_id, title, description, eta_date, eta_time, status, created_at, updated_at
)
select
  id, team_member_id, title, description, eta_date, eta_time, status, created_at, updated_at
from public.team_todos;

insert into public.dc_leads (
  id, name, company, email, phone, created_at, updated_at, industry, tags, stage, owner_id,
  next_follow_up_at, lost_reason, lost_note, service_interest, expected_value_monthly, city, source,
  campaign, phone_e164, first_contacted_at, converted_client_id, converted_at, created_by,
  stage_changed_at, last_activity_at, deleted_at, deleted_by, website, deal_type, source_detail,
  source_url
)
select
  id, name, company, email, phone, created_at, updated_at, industry, tags, stage, owner_id,
  next_follow_up_at, lost_reason, lost_note, service_interest, expected_value_monthly, city, source,
  campaign, phone_e164, first_contacted_at, converted_client_id, converted_at, created_by,
  stage_changed_at, last_activity_at, deleted_at, deleted_by, website, deal_type, source_detail,
  source_url
from public.leads;

insert into public.dc_lead_notes (
  id, lead_id, body, created_at, updated_at, author_id
)
select
  id, lead_id, body, created_at, updated_at, author_id
from public.lead_notes;

insert into public.dc_lead_follow_ups (
  id, lead_id, follow_up_date, follow_up_time, status, created_at, updated_at, note, due_at, outcome,
  owner_id, completed_at
)
select
  id, lead_id, follow_up_date, follow_up_time, status, created_at, updated_at, note, due_at, outcome,
  owner_id, completed_at
from public.lead_follow_ups;

insert into public.dc_lead_tasks (
  id, lead_id, title, description, priority, status, created_at, updated_at, eta_date, eta_time,
  owner_id, created_by, outcome, completed_at
)
select
  id, lead_id, title, description, priority, status, created_at, updated_at, eta_date, eta_time,
  owner_id, created_by, outcome, completed_at
from public.lead_tasks;

insert into public.dc_lead_meetings (
  id, lead_id, title, description, status, from_date, from_time, to_date, to_time, venue, created_at,
  updated_at, owner_id, created_by, attendee_ids, meeting_link, outcome, completed_at
)
select
  id, lead_id, title, description, status, from_date, from_time, to_date, to_time, venue, created_at,
  updated_at, owner_id, created_by, attendee_ids, meeting_link, outcome, completed_at
from public.lead_meetings;

insert into public.dc_lead_calls (
  id, lead_id, title, description, status, start_date, start_time, duration_minutes, created_at,
  updated_at, owner_id, created_by, outcome, completed_at
)
select
  id, lead_id, title, description, status, start_date, start_time, duration_minutes, created_at,
  updated_at, owner_id, created_by, outcome, completed_at
from public.lead_calls;

insert into public.dc_lead_stage_history (
  id, lead_id, from_stage, to_stage, changed_by, changed_at, note
)
select
  id, lead_id, from_stage, to_stage, changed_by, changed_at, note
from public.lead_stage_history;

insert into public.dc_assignment_rules (
  id, name, conditions, strategy, member_ids, rr_pointer, active, priority, created_at, updated_at
)
select
  id, name, conditions, strategy, member_ids, rr_pointer, active, priority, created_at, updated_at
from public.assignment_rules;

insert into public.dc_crm_picklists (
  id, type, key, label, sort_order, active, created_at, updated_at, category
)
select
  id, type, key, label, sort_order, active, created_at, updated_at, category
from public.crm_picklists;

insert into public.dc_crm_settings (
  id, stage_config, fallback_owner_id, follow_up_offset_days, no_answer_nudge_attempts, updated_at,
  cold_after_days
)
select
  id, stage_config, fallback_owner_id, follow_up_offset_days, no_answer_nudge_attempts, updated_at,
  cold_after_days
from public.crm_settings;

insert into public.dc_crm_saved_views (
  id, team_member_id, name, query, created_at
)
select
  id, team_member_id, name, query, created_at
from public.crm_saved_views;

insert into public.dc_crm_user_preferences (
  team_member_id, lead_columns, new_lead_assigned, updated_at
)
select
  team_member_id, lead_columns, new_lead_assigned, updated_at
from public.crm_user_preferences;

insert into public.dc_growth_ad_accounts (
  id, account_name, ad_account_id, created_at, updated_at, currency_code, client_id, platform,
  manager_id, last_synced_at
)
select
  id, account_name, ad_account_id, created_at, updated_at, currency_code, client_id, platform,
  manager_id, last_synced_at
from public.growth_ad_accounts;

insert into public.dc_growth_adsets (
  id, ad_account_id, campaign_id, adset_id, adset_name, performance_goal, location_summary,
  age_summary, custom_targeting_summary, detailed_targeting_summary, placements_summary, created_at,
  updated_at, status
)
select
  id, ad_account_id, campaign_id, adset_id, adset_name, performance_goal, location_summary,
  age_summary, custom_targeting_summary, detailed_targeting_summary, placements_summary, created_at,
  updated_at, status
from public.growth_ad_adsets;

insert into public.dc_growth_ads (
  id, ad_account_id, campaign_id, adset_id, ad_id, ad_name, thumbnail_url, primary_text, headline,
  created_at, updated_at, status
)
select
  id, ad_account_id, campaign_id, adset_id, ad_id, ad_name, thumbnail_url, primary_text, headline,
  created_at, updated_at, status
from public.growth_ad_ad;

insert into public.dc_growth_campaign_daily_metrics (
  id, ad_account_id, campaign_id, campaign_name, status, metric_date, spend, impressions, clicks,
  conversions, created_at, updated_at, objective, reach, cpm, frequency, conversion_value
)
select
  id, ad_account_id, campaign_id, campaign_name, status, metric_date, spend, impressions, clicks,
  conversions, created_at, updated_at, objective, reach, cpm, frequency, conversion_value
from public.growth_ad_campaign_daily_metrics;

insert into public.dc_growth_adset_daily_metrics (
  id, ad_account_id, campaign_id, adset_id, adset_name, metric_date, spend, impressions, reach, clicks,
  cpm, frequency, conversions, created_at, updated_at
)
select
  id, ad_account_id, campaign_id, adset_id, adset_name, metric_date, spend, impressions, reach, clicks,
  cpm, frequency, conversions, created_at, updated_at
from public.growth_ad_adset_daily_metrics;

insert into public.dc_growth_ad_daily_metrics (
  id, ad_account_id, campaign_id, adset_id, ad_id, ad_name, metric_date, spend, impressions, reach,
  clicks, cpm, frequency, conversions, created_at, updated_at
)
select
  id, ad_account_id, campaign_id, adset_id, ad_id, ad_name, metric_date, spend, impressions, reach,
  clicks, cpm, frequency, conversions, created_at, updated_at
from public.growth_ad_daily_metrics;

insert into public.dc_growth_benchmarks (
  level, item_id, id, ad_account_id, campaign_id, mode, method, window_days, lookback_days, min_results, "values",
  locked_kpis, edited_kpis, best_windows, reason, agreed_with, agreed_on, status, auto_advance,
  suggest_updates, needs_review, new_best_dismissed_until, created_at, updated_at
)
select
  'campaign', campaign_id, id, ad_account_id, campaign_id, mode, method, window_days, lookback_days, min_results, "values",
  locked_kpis, edited_kpis, best_windows, reason, agreed_with, agreed_on, status, auto_advance,
  suggest_updates, needs_review, new_best_dismissed_until, created_at, updated_at
from public.campaign_benchmarks;

insert into public.dc_growth_benchmarks (
  level, item_id, id, ad_account_id, campaign_id, mode, method, window_days, lookback_days, min_results, "values",
  locked_kpis, edited_kpis, best_windows, reason, agreed_with, agreed_on, status, auto_advance,
  suggest_updates, needs_review, new_best_dismissed_until, created_at, updated_at
)
select
  'adset', adset_id, id, ad_account_id, campaign_id, mode, method, window_days, lookback_days, min_results, "values",
  locked_kpis, edited_kpis, best_windows, reason, agreed_with, agreed_on, status, auto_advance,
  suggest_updates, needs_review, new_best_dismissed_until, created_at, updated_at
from public.adset_benchmarks;

insert into public.dc_growth_organic_accounts (
  id, platform, account_name, account_id, followers, created_at, updated_at, client_id, last_synced_at
)
select
  id, platform, account_name, account_id, followers, created_at, updated_at, client_id, last_synced_at
from public.growth_organic_accounts;

insert into public.dc_growth_organic_profiles (
  id, instagram_id, username, followers_count, organic_account_id, created_at, updated_at
)
select
  id, instagram_id, username, followers_count, organic_account_id, created_at, updated_at
from public.growth_organic_profiles;

insert into public.dc_growth_organic_posts (
  id, account_id, post_id, caption, media_type, created_at, reach, impressions, likes, comments, saves,
  shares, reposts, post_thumbnail
)
select
  id, account_id, post_id, caption, media_type, created_at, reach, impressions, likes, comments, saves,
  shares, reposts, post_thumbnail
from public.growth_organic_posts_metrics;

insert into public.dc_growth_organic_daily_followers (
  id, account_id, date, followers_gained
)
select
  id, account_id, date, followers_gained
from public.growth_organic_daily_followers;

-- The old digests stay behind: the app does not show or make them any more
insert into public.dc_notifications (
  id, recipient_team_member_id, notification_type, title, message, status, related_id, created_at,
  read_at
)
select
  id, recipient_team_member_id, notification_type, title, message, status, related_id, created_at,
  read_at
from public.notifications
where notification_type in ('task', 'lead_assigned', 'approval');

insert into public.dc_audit_log (
  id, entity_type, entity_id, field, old_value, new_value, actor_id, created_at
)
select
  id, entity_type, entity_id, field, old_value, new_value, actor_id, created_at
from public.audit_log;

-- The links between two tables that point to each other
update public.dc_clients n set source_lead_id = o.source_lead_id
from public.clients o where o.id = n.id and o.source_lead_id is not null;
update public.dc_posts n set source_production_plan_item_id = o.source_production_plan_item_id
from public.posts o where o.id = n.id and o.source_production_plan_item_id is not null;

-- A link that was saved with a lead becomes a note
insert into public.dc_lead_notes (lead_id, body, created_at, updated_at, author_id)
select lead_id, concat_ws(': ', nullif(trim(label), ''), url), created_at, updated_at, created_by
from public.lead_attachments;

-- New rows count on from the last number
select setval('public.dc_task_key_seq', (select last_value from public.task_key_seq));
select setval(pg_get_serial_sequence('public.dc_growth_adsets', 'id'), coalesce((select max(id) from public.dc_growth_adsets), 0) + 1, false);
select setval(pg_get_serial_sequence('public.dc_growth_ads', 'id'), coalesce((select max(id) from public.dc_growth_ads), 0) + 1, false);
select setval(pg_get_serial_sequence('public.dc_growth_campaign_daily_metrics', 'id'), coalesce((select max(id) from public.dc_growth_campaign_daily_metrics), 0) + 1, false);
select setval(pg_get_serial_sequence('public.dc_growth_adset_daily_metrics', 'id'), coalesce((select max(id) from public.dc_growth_adset_daily_metrics), 0) + 1, false);
select setval(pg_get_serial_sequence('public.dc_growth_ad_daily_metrics', 'id'), coalesce((select max(id) from public.dc_growth_ad_daily_metrics), 0) + 1, false);
select setval(pg_get_serial_sequence('public.dc_growth_organic_posts', 'id'), coalesce((select max(id) from public.dc_growth_organic_posts), 0) + 1, false);
select setval(pg_get_serial_sequence('public.dc_growth_organic_daily_followers', 'id'), coalesce((select max(id) from public.dc_growth_organic_daily_followers), 0) + 1, false);

-- Stop, and undo everything, when a table does not have all its rows
do $$
declare
  problem text;
begin
  select string_agg(name || ': ' || old_rows || ' before, ' || new_rows || ' now', '; ') into problem
  from (values
    ('dc_team_members', (select count(*) from public.team_members), (select count(*) from public.dc_team_members)),
    ('dc_clients', (select count(*) from public.clients), (select count(*) from public.dc_clients)),
    ('dc_profiles', (select count(*) from public.profiles), (select count(*) from public.dc_profiles)),
    ('dc_sm_projects', (select count(*) from public.sm_projects), (select count(*) from public.dc_sm_projects)),
    ('dc_sm_project_team_members', (select count(*) from public.sm_project_team_members), (select count(*) from public.dc_sm_project_team_members)),
    ('dc_dev_projects', (select count(*) from public.dev_projects), (select count(*) from public.dc_dev_projects)),
    ('dc_dev_project_team_members', (select count(*) from public.dev_project_team_members), (select count(*) from public.dc_dev_project_team_members)),
    ('dc_other_projects', (select count(*) from public.other_projects), (select count(*) from public.dc_other_projects)),
    ('dc_other_project_team_members', (select count(*) from public.other_project_team_members), (select count(*) from public.dc_other_project_team_members)),
    ('dc_project_messages', (select count(*) from public.project_messages), (select count(*) from public.dc_project_messages)),
    ('dc_production_plans', (select count(*) from public.production_plans), (select count(*) from public.dc_production_plans)),
    ('dc_production_plan_team_members', (select count(*) from public.production_plan_team_members), (select count(*) from public.dc_production_plan_team_members)),
    ('dc_posts', (select count(*) from public.posts), (select count(*) from public.dc_posts)),
    ('dc_production_plan_items', (select count(*) from public.production_plan_items), (select count(*) from public.dc_production_plan_items)),
    ('dc_post_approval_requests', (select count(*) from public.post_approval_requests), (select count(*) from public.dc_post_approval_requests)),
    ('dc_shoot_bookings', (select count(*) from public.shoot_bookings), (select count(*) from public.dc_shoot_bookings)),
    ('dc_tasks', (select count(*) from public.tasks), (select count(*) from public.dc_tasks)),
    ('dc_task_assignees', (select count(distinct (task_id, team_member_id)) from public.task_assignees where team_member_id is not null)
    + (select count(*) from public.tasks t where t.assigned_to_team_member_id is not null and not exists
      (select 1 from public.task_assignees a where a.task_id = t.id and a.team_member_id is not null)), (select count(*) from public.dc_task_assignees)),
    ('dc_task_followers', (select count(*) from public.task_followers), (select count(*) from public.dc_task_followers)),
    ('dc_task_dependencies', (select count(*) from public.task_dependencies), (select count(*) from public.dc_task_dependencies)),
    ('dc_task_checklist_items', (select count(*) from public.task_checklist_items), (select count(*) from public.dc_task_checklist_items)),
    ('dc_task_comments', (select count(*) from public.task_comments), (select count(*) from public.dc_task_comments)),
    ('dc_task_comment_reads', (select count(*) from public.task_comment_reads), (select count(*) from public.dc_task_comment_reads)),
    ('dc_task_attachments', (select count(*) from public.task_attachments), (select count(*) from public.dc_task_attachments)),
    ('dc_task_activity', (select count(*) from public.task_activity), (select count(*) from public.dc_task_activity)),
    ('dc_task_saved_views', (select count(*) from public.task_saved_views), (select count(*) from public.dc_task_saved_views)),
    ('dc_team_todos', (select count(*) from public.team_todos), (select count(*) from public.dc_team_todos)),
    ('dc_leads', (select count(*) from public.leads), (select count(*) from public.dc_leads)),
    ('dc_lead_notes', (select count(*) from public.lead_notes) + (select count(*) from public.lead_attachments), (select count(*) from public.dc_lead_notes)),
    ('dc_lead_follow_ups', (select count(*) from public.lead_follow_ups), (select count(*) from public.dc_lead_follow_ups)),
    ('dc_lead_tasks', (select count(*) from public.lead_tasks), (select count(*) from public.dc_lead_tasks)),
    ('dc_lead_meetings', (select count(*) from public.lead_meetings), (select count(*) from public.dc_lead_meetings)),
    ('dc_lead_calls', (select count(*) from public.lead_calls), (select count(*) from public.dc_lead_calls)),
    ('dc_lead_stage_history', (select count(*) from public.lead_stage_history), (select count(*) from public.dc_lead_stage_history)),
    ('dc_assignment_rules', (select count(*) from public.assignment_rules), (select count(*) from public.dc_assignment_rules)),
    ('dc_crm_picklists', (select count(*) from public.crm_picklists), (select count(*) from public.dc_crm_picklists)),
    ('dc_crm_settings', (select count(*) from public.crm_settings), (select count(*) from public.dc_crm_settings)),
    ('dc_crm_saved_views', (select count(*) from public.crm_saved_views), (select count(*) from public.dc_crm_saved_views)),
    ('dc_crm_user_preferences', (select count(*) from public.crm_user_preferences), (select count(*) from public.dc_crm_user_preferences)),
    ('dc_growth_ad_accounts', (select count(*) from public.growth_ad_accounts), (select count(*) from public.dc_growth_ad_accounts)),
    ('dc_growth_adsets', (select count(*) from public.growth_ad_adsets), (select count(*) from public.dc_growth_adsets)),
    ('dc_growth_ads', (select count(*) from public.growth_ad_ad), (select count(*) from public.dc_growth_ads)),
    ('dc_growth_campaign_daily_metrics', (select count(*) from public.growth_ad_campaign_daily_metrics), (select count(*) from public.dc_growth_campaign_daily_metrics)),
    ('dc_growth_adset_daily_metrics', (select count(*) from public.growth_ad_adset_daily_metrics), (select count(*) from public.dc_growth_adset_daily_metrics)),
    ('dc_growth_ad_daily_metrics', (select count(*) from public.growth_ad_daily_metrics), (select count(*) from public.dc_growth_ad_daily_metrics)),
    ('dc_growth_benchmarks', (select count(*) from public.campaign_benchmarks) + (select count(*) from public.adset_benchmarks), (select count(*) from public.dc_growth_benchmarks)),
    ('dc_growth_organic_accounts', (select count(*) from public.growth_organic_accounts), (select count(*) from public.dc_growth_organic_accounts)),
    ('dc_growth_organic_profiles', (select count(*) from public.growth_organic_profiles), (select count(*) from public.dc_growth_organic_profiles)),
    ('dc_growth_organic_posts', (select count(*) from public.growth_organic_posts_metrics), (select count(*) from public.dc_growth_organic_posts)),
    ('dc_growth_organic_daily_followers', (select count(*) from public.growth_organic_daily_followers), (select count(*) from public.dc_growth_organic_daily_followers)),
    ('dc_notifications', (select count(*) from public.notifications where notification_type in ('task', 'lead_assigned', 'approval')), (select count(*) from public.dc_notifications)),
    ('dc_audit_log', (select count(*) from public.audit_log), (select count(*) from public.dc_audit_log))
  ) as counts (name, old_rows, new_rows)
  where old_rows <> new_rows;

  if problem is not null then
    raise exception 'Not everything was copied: %', problem;
  end if;
end;
$$;

-- The triggers work again from here on
do $$
declare
  new_table text;
begin
  for new_table in select tablename from pg_tables where schemaname = 'public' and tablename like 'dc\_%' loop
    execute format('alter table public.%I enable trigger user', new_table);
  end loop;
end;
$$;
