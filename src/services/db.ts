// Central map of database tables and the columns each service reads.
// Use it like: DB.POSTS.TABLE and DB.POSTS.SELECT.
// Keeping table names and select strings in one place makes services easy to read.

const POST_SELECT = `
  id,
  project_id,
  post_title,
  post_type,
  socials,
  post_links,
  to_be_posted_date,
  to_be_posted_time,
  posted_date,
  posted_time,
  status,
  content_pillar,
  context_description,
  script,
  reference_link,
  shoot_date,
  shoot_notes,
  source_production_plan_item_id,
  created_at,
  projects:sm_projects (
    project_name,
    clients ( client_name )
  )
`;

const PROJECT_SELECT = `
  id,
  project_name,
  client_id,
  socials,
  manager_id,
  start_date,
  eta_date,
  is_active,
  committed_single_posts,
  committed_carousels,
  committed_reels,
  committed_stories,
  committed_videos,
  created_at,
  updated_at,
  clients ( id, client_name ),
  team_members:manager_id ( id, member_name, team_role )
`;

const DEV_PROJECT_SELECT = `
  id,
  project_name,
  client_id,
  manager_id,
  description,
  repo_url,
  staging_url,
  production_url,
  start_date,
  eta_date,
  status,
  created_at,
  updated_at,
  clients ( id, client_name ),
  team_members:manager_id ( id, member_name, team_role )
`;

const OTHER_PROJECT_SELECT = `
  id,
  project_name,
  client_id,
  manager_id,
  description,
  start_date,
  eta_date,
  is_active,
  created_at,
  updated_at,
  clients ( id, client_name ),
  team_members:manager_id ( id, member_name, team_role )
`;

const ASSIGNMENT_SELECT = `
  id,
  project_id,
  member_id,
  started_at,
  ended_at,
  created_at,
  updated_at,
  projects:sm_projects (
    id,
    project_name,
    client_id,
    clients ( id, client_name )
  )
`;

const DEV_ASSIGNMENT_SELECT = `
  id,
  project_id,
  member_id,
  started_at,
  ended_at,
  created_at,
  updated_at,
  projects:dev_projects (
    id,
    project_name,
    client_id,
    clients ( id, client_name )
  )
`;

const OTHER_ASSIGNMENT_SELECT = `
  id,
  project_id,
  member_id,
  started_at,
  ended_at,
  created_at,
  updated_at,
  projects:other_projects (
    id,
    project_name,
    client_id,
    clients ( id, client_name )
  )
`;

const APPROVAL_SELECT = `
  id,
  status,
  project_id,
  requested_by_team_member_id,
  reviewed_by_team_member_id,
  reviewed_at,
  rejection_reason,
  approved_post_id,
  post_payload,
  created_at,
  projects:sm_projects (
    project_name,
    manager_id,
    clients ( client_name )
  ),
  requester:team_members!requested_by_team_member_id (
    member_name
  )
`;

const PRODUCTION_PLAN_SELECT = `
  id,
  client_id,
  plan_name,
  plan_description,
  shoot_date,
  reels_count,
  images_count,
  carousels_count,
  manager_id,
  shoot_incharge_id,
  created_at,
  updated_at,
  clients (
    id,
    client_name
  ),
  manager:team_members!manager_id (
    id,
    member_name
  ),
  shoot_incharge:team_members!shoot_incharge_id (
    id,
    member_name
  )
`;

const PLAN_ASSIGNMENT_SELECT = `
  id,
  production_plan_id,
  member_id,
  started_at,
  ended_at,
  created_at,
  updated_at,
  production_plans (
    id,
    plan_name,
    client_id,
    clients ( id, client_name )
  )
`;

const PRODUCTION_PLAN_ITEM_SELECT = `
  id,
  production_plan_id,
  item_name,
  shoot_date,
  context_description,
  content_pillar,
  script,
  reference_link,
  manager_approval,
  shoot_incharge_approval,
  client_approval,
  shoot_completed,
  shoot_notes,
  post_type,
  socials,
  moved_to_post_id,
  created_at,
  updated_at
`;

const TASK_SELECT = `
  id,
  sm_project_id,
  dev_project_id,
  other_project_id,
  client_id,
  dependency_client_id,
  title,
  description,
  created_by_team_member_id,
  assigned_to_team_member_id,
  priority,
  eta_date,
  eta_time,
  status,
  created_at,
  updated_at,
  projects:sm_projects (
    id,
    project_name,
    manager_id,
    manager:team_members!manager_id ( id, member_name ),
    clients ( id, client_name )
  ),
  dev_projects (
    id,
    project_name,
    manager_id,
    manager:team_members!manager_id ( id, member_name ),
    clients ( id, client_name )
  ),
  other_projects (
    id,
    project_name,
    manager_id,
    manager:team_members!manager_id ( id, member_name ),
    clients ( id, client_name )
  ),
  client:clients!client_id (
    id,
    client_name
  ),
  dependency_client:clients!dependency_client_id (
    id,
    client_name
  ),
  created_by:team_members!created_by_team_member_id (
    id,
    member_name
  ),
  assigned_to:team_members!assigned_to_team_member_id (
    id,
    member_name
  ),
  task_tags (
    team_member_id,
    team_members ( id, member_name )
  ),
  task_assignees (
    team_member_id,
    client_id,
    team_members ( id, member_name ),
    clients ( id, client_name )
  )
`;

const TASK_TAG_SELECT = `
  id,
  task_id,
  team_member_id,
  created_at
`;

const TASK_MESSAGE_SELECT = `
  id,
  task_id,
  author_team_member_id,
  author_client_id,
  body,
  mentioned_team_member_ids,
  mentioned_client_ids,
  created_at,
  author:team_members!author_team_member_id (
    id,
    member_name
  ),
  author_client:clients!author_client_id (
    id,
    client_name
  )
`;

const PROJECT_MESSAGE_SELECT = `
  id,
  sm_project_id,
  author_team_member_id,
  author_client_id,
  body,
  mentioned_team_member_ids,
  mentioned_client_ids,
  created_at,
  author:team_members!author_team_member_id (
    id,
    member_name
  ),
  author_client:clients!author_client_id (
    id,
    client_name
  )
`;

const SUBTASK_SELECT = `
  id,
  parent_task_id,
  title,
  description,
  created_by_team_member_id,
  created_by_client_id,
  assigned_to_team_member_id,
  assigned_to_client_id,
  priority,
  eta_date,
  eta_time,
  status,
  created_at,
  updated_at,
  created_by:team_members!created_by_team_member_id (
    id,
    member_name
  ),
  created_by_client:clients!created_by_client_id (
    id,
    client_name
  ),
  assigned_to:team_members!assigned_to_team_member_id (
    id,
    member_name
  ),
  assigned_to_client:clients!assigned_to_client_id (
    id,
    client_name
  ),
  subtask_assignees (
    team_member_id,
    client_id,
    team_members ( id, member_name ),
    clients ( id, client_name )
  )
`;

export const DB = {
  PROFILES: {
    TABLE: "profiles",
    SELECT: "id, role, client_id, team_member_id",
  },
  TEAM_MEMBERS: {
    TABLE: "team_members",
    SELECT: "*",
  },
  CLIENTS: {
    TABLE: "clients",
    SELECT:
      "*, account_owner:team_members!account_owner_id ( id, member_name ), source_lead:leads!source_lead_id ( id, name )",
  },
  PROJECTS: {
    TABLE: "sm_projects",
    SELECT: PROJECT_SELECT,
  },
  DEV_PROJECTS: {
    TABLE: "dev_projects",
    SELECT: DEV_PROJECT_SELECT,
  },
  OTHER_PROJECTS: {
    TABLE: "other_projects",
    SELECT: OTHER_PROJECT_SELECT,
  },
  SM_PROJECT_TEAM_MEMBERS: {
    TABLE: "sm_project_team_members",
    SELECT: ASSIGNMENT_SELECT,
  },
  DEV_PROJECT_TEAM_MEMBERS: {
    TABLE: "dev_project_team_members",
    SELECT: DEV_ASSIGNMENT_SELECT,
  },
  OTHER_PROJECT_TEAM_MEMBERS: {
    TABLE: "other_project_team_members",
    SELECT: OTHER_ASSIGNMENT_SELECT,
  },
  POSTS: {
    TABLE: "posts",
    SELECT: POST_SELECT,
  },
  POST_APPROVAL_REQUESTS: {
    TABLE: "post_approval_requests",
    SELECT: APPROVAL_SELECT,
  },
  NOTIFICATIONS: {
    TABLE: "notifications",
    SELECT:
      "id, recipient_team_member_id, notification_type, title, message, status, related_id, created_at, read_at",
  },
  PRODUCTION_PLANS: {
    TABLE: "production_plans",
    SELECT: PRODUCTION_PLAN_SELECT,
  },
  PRODUCTION_PLAN_ITEMS: {
    TABLE: "production_plan_items",
    SELECT: PRODUCTION_PLAN_ITEM_SELECT,
  },
  PRODUCTION_PLAN_TEAM_MEMBERS: {
    TABLE: "production_plan_team_members",
    SELECT: PLAN_ASSIGNMENT_SELECT,
  },
  SHOOT_BOOKINGS: {
    TABLE: "shoot_bookings",
    SELECT:
      "id, client_id, production_plan_id, shoot_date, start_time, end_time, notes, status, created_at, clients ( client_name ), production_plans ( plan_name )",
  },
  TASKS: {
    TABLE: "tasks",
    SELECT: TASK_SELECT,
  },
  TASK_TAGS: {
    TABLE: "task_tags",
    SELECT: TASK_TAG_SELECT,
  },
  TASK_ASSIGNEES: {
    TABLE: "task_assignees",
    SELECT: "id, task_id, team_member_id, client_id, created_at",
  },
  TASK_MESSAGES: {
    TABLE: "task_messages",
    SELECT: TASK_MESSAGE_SELECT,
  },
  PROJECT_MESSAGES: {
    TABLE: "project_messages",
    SELECT: PROJECT_MESSAGE_SELECT,
  },
  SUBTASKS: {
    TABLE: "subtasks",
    SELECT: SUBTASK_SELECT,
  },
  SUBTASK_ASSIGNEES: {
    TABLE: "subtask_assignees",
    SELECT: "id, subtask_id, team_member_id, client_id, created_at",
  },
  LEADS: {
    TABLE: "leads",
    SELECT:
      "id, name, company, email, phone, phone_e164, industry, lead_score, stage, owner_id, next_follow_up_at, lost_reason, lost_note, service_interest, expected_value_monthly, city, source, campaign, tags, address, first_contacted_at, converted_client_id, converted_at, created_by, stage_changed_at, last_activity_at, deleted_at, created_at, updated_at, owner:team_members!owner_id ( id, member_name ), converted_client:clients!converted_client_id ( id, client_name )",
  },
  LEAD_NOTES: {
    TABLE: "lead_notes",
    SELECT:
      "id, lead_id, body, author_id, created_at, updated_at, author:team_members!author_id ( id, member_name )",
  },
  LEAD_ATTACHMENTS: {
    TABLE: "lead_attachments",
    SELECT: "id, lead_id, url, label, created_by, created_at, updated_at",
  },
  LEAD_TASKS: {
    TABLE: "lead_tasks",
    SELECT:
      "id, lead_id, title, description, priority, status, eta_date, eta_time, owner_id, created_by, reminder_minutes, outcome, completed_at, created_at, updated_at",
  },
  LEAD_MEETINGS: {
    TABLE: "lead_meetings",
    SELECT:
      "id, lead_id, title, description, status, from_date, from_time, to_date, to_time, venue, owner_id, created_by, attendee_ids, reminder_minutes, meeting_link, outcome, completed_at, created_at, updated_at",
  },
  LEAD_CALLS: {
    TABLE: "lead_calls",
    SELECT:
      "id, lead_id, title, description, status, start_date, start_time, duration_minutes, owner_id, created_by, reminder_minutes, outcome, completed_at, created_at, updated_at",
  },
  LEAD_FOLLOW_UPS: {
    TABLE: "lead_follow_ups",
    SELECT:
      "id, lead_id, follow_up_date, follow_up_time, status, note, due_at, outcome, owner_id, completed_at, created_at, updated_at",
  },
  LEAD_STAGE_HISTORY: {
    TABLE: "lead_stage_history",
    SELECT:
      "id, lead_id, from_stage, to_stage, changed_by, changed_at, note, changer:team_members!changed_by ( id, member_name )",
  },
  AUDIT_LOG: {
    TABLE: "audit_log",
    SELECT:
      "id, entity_type, entity_id, field, old_value, new_value, actor_id, created_at, actor:team_members!actor_id ( id, member_name )",
  },
  CRM_PICKLISTS: {
    TABLE: "crm_picklists",
    SELECT: "id, type, key, label, sort_order, active",
  },
  CRM_SETTINGS: {
    TABLE: "crm_settings",
    SELECT: "stage_config, fallback_owner_id, follow_up_offset_days, no_answer_nudge_attempts",
  },
  ASSIGNMENT_RULES: {
    TABLE: "assignment_rules",
    SELECT: "id, name, conditions, strategy, member_ids, active, priority",
  },
  CRM_SAVED_VIEWS: {
    TABLE: "crm_saved_views",
    SELECT: "id, name, query",
  },
  CRM_USER_PREFERENCES: {
    TABLE: "crm_user_preferences",
    SELECT:
      "lead_columns, leads_view, follow_up_reminders, overdue_digest, new_lead_assigned, email_reminders",
  },
  CRM_RPC: {
    FIND_DUPLICATES: "crm_find_duplicates",
    BULK_UPDATE: "crm_bulk_update_leads",
    MERGE: "crm_merge_leads",
    CONVERT: "convert_lead_to_client",
  },
  /** Analytics → Sales tab: slim columns only (tables come from LEADS / LEAD_* entries). */
  SALES_DASHBOARD: {
    LEAD_SELECT:
      "id, stage, owner_id, source, created_at, first_contacted_at, next_follow_up_at, expected_value_monthly, lost_reason",
    HISTORY_SELECT: "lead_id, to_stage, changed_at",
    ACTIVITY_SELECT: "lead_id, owner_id, completed_at",
    NOTE_SELECT: "lead_id, author_id, created_at",
  },
  /** My Day rows: follow-ups / meetings with the lead they belong to. */
  CRM_MY_DAY: {
    FOLLOW_UP_SELECT:
      "id, lead_id, follow_up_date, follow_up_time, status, note, due_at, outcome, owner_id, completed_at, created_at, updated_at, lead:leads!lead_id ( id, name, phone_e164, stage, deleted_at )",
    MEETING_SELECT:
      "id, lead_id, title, description, status, from_date, from_time, to_date, to_time, venue, owner_id, created_by, attendee_ids, reminder_minutes, meeting_link, outcome, completed_at, created_at, updated_at, lead:leads!lead_id ( id, name, phone_e164, stage, deleted_at )",
    NEW_LEAD_SELECT: "id, name, phone_e164, stage, deleted_at, owner_id, created_at",
  },
  TEAM_TODOS: {
    TABLE: "team_todos",
    SELECT:
      "id, team_member_id, title, description, eta_date, eta_time, status, created_at, updated_at",
  },
  GROWTH_ORGANIC_ACCOUNTS: {
    TABLE: "growth_organic_accounts",
    SELECT:
      "id, platform, account_name, account_id, followers, profile_picture, is_active, client_id, last_synced_at, created_at",
  },
  GROWTH_ORGANIC_PROFILES: {
    TABLE: "growth_organic_profiles",
    SELECT:
      "id, instagram_id, username, followers_count, organic_account_id, created_at",
  },
  GROWTH_ORGANIC_POSTS_METRICS: {
    TABLE: "growth_organic_posts_metrics",
    SELECT:
      "id, account_id, post_id, caption, media_type, created_at, reach, impressions, likes, comments, saves, shares, reposts, post_thumbnail",
  },
  GROWTH_ORGANIC_DAILY_FOLLOWERS: {
    TABLE: "growth_organic_daily_followers",
    SELECT: "date, followers_gained",
  },
  GROWTH_AD_ACCOUNTS: {
    TABLE: "growth_ad_accounts",
    SELECT:
      "id, client_id, client_name, account_name, ad_account_id, currency_code, platform, manager_id, last_synced_at, created_at",
  },
  GROWTH_JOB_RUNS: {
    TABLE: "growth_job_runs",
    SELECT: "id, job, started_at, finished_at, status, error, meta, created_at",
  },
  CAMPAIGN_SETTINGS_SNAPSHOTS: {
    TABLE: "campaign_settings_snapshots",
    SELECT:
      "id, ad_account_id, campaign_id, snapshot_date, settings, created_at, updated_at",
  },
  CAMPAIGN_KPI_CONFIG: {
    TABLE: "campaign_kpi_config",
    SELECT:
      "id, ad_account_id, campaign_id, primary_kpi, primary_direction, secondary_kpis, min_results, qualified_call_seconds, last_goal_change_at, created_at, updated_at",
  },
  CAMPAIGN_BENCHMARKS: {
    TABLE: "campaign_benchmarks",
    SELECT:
      "id, ad_account_id, campaign_id, platform, mode, method, window_days, lookback_days, min_results, values, locked_kpis, edited_kpis, best_windows, eligible_windows, excluded, attribution_setting, currency, reason, agreed_with, agreed_on, status, auto_advance, suggest_updates, needs_review, created_by, approved_by, approved_at, superseded_at, new_best_dismissed_until, created_at, updated_at",
  },
  ADSET_KPI_CONFIG: {
    TABLE: "adset_kpi_config",
    SELECT:
      "id, ad_account_id, campaign_id, adset_id, primary_kpi, primary_direction, secondary_kpis, min_results, qualified_call_seconds, last_goal_change_at, created_at, updated_at",
  },
  ADSET_BENCHMARKS: {
    TABLE: "adset_benchmarks",
    SELECT:
      "id, ad_account_id, campaign_id, adset_id, platform, mode, method, window_days, lookback_days, min_results, values, locked_kpis, edited_kpis, best_windows, eligible_windows, excluded, attribution_setting, currency, reason, agreed_with, agreed_on, status, auto_advance, suggest_updates, needs_review, created_by, approved_by, approved_at, superseded_at, new_best_dismissed_until, created_at, updated_at",
  },
  CURRENCIES: {
    TABLE: "currencies",
    SELECT: "code, name, symbol",
  },
  GROWTH_AD_CAMPAIGN_DAILY_METRICS: {
    TABLE: "growth_ad_campaign_daily_metrics",
    SELECT:
      "id, ad_account_id, campaign_id, campaign_name, status, objective, metric_date, spend, impressions, reach, clicks, cpm, frequency, conversions, conversion_value, search_impression_share, search_budget_lost_impression_share, search_rank_lost_impression_share, active_view_viewability, video_views, average_cpv, video_quartile_p25_rate, video_quartile_p50_rate, video_quartile_p75_rate, video_quartile_p100_rate, local_shop_visits, local_website_visits, local_direction_views, local_calls, local_orders, local_menu_views, local_other_actions",
  },
  GROWTH_AD_ASSET_GROUP_DAILY_METRICS: {
    TABLE: "growth_ad_asset_group_daily_metrics",
    SELECT:
      "id, ad_account_id, campaign_id, asset_group_id, asset_group_name, metric_date, ad_network_type, spend, impressions, clicks, conversions, conversion_value",
  },
  GROWTH_AD_CALL_METRICS: {
    TABLE: "growth_ad_call_metrics",
    SELECT:
      "id, ad_account_id, campaign_id, call_resource_name, start_call_at, end_call_at, call_duration_seconds, call_status, caller_area_code, caller_country_code, call_tracking_display_location, metric_date",
  },
  GROWTH_AD_ADSETS: {
    TABLE: "growth_ad_adsets",
    SELECT:
      "id, ad_account_id, campaign_id, adset_id, adset_name, status, performance_goal, location_summary, age_summary, custom_targeting_summary, detailed_targeting_summary, placements_summary",
  },
  GROWTH_AD_ADSET_DAILY_METRICS: {
    TABLE: "growth_ad_adset_daily_metrics",
    SELECT:
      "id, ad_account_id, campaign_id, adset_id, adset_name, metric_date, spend, impressions, reach, clicks, cpm, frequency, conversions",
  },
  GROWTH_AD_AD: {
    TABLE: "growth_ad_ad",
    SELECT:
      "id, ad_account_id, campaign_id, adset_id, ad_id, ad_name, status, thumbnail_url, primary_text, headline",
  },
  GROWTH_AD_DAILY_METRICS: {
    TABLE: "growth_ad_daily_metrics",
    SELECT:
      "id, ad_account_id, campaign_id, adset_id, ad_id, ad_name, metric_date, spend, impressions, reach, clicks, cpm, frequency, conversions",
  },
} as const;
