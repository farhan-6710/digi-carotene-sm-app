-- After the new app works: put the old tables aside as old_*. Nothing is deleted.

-- A new login and the task files must not ask the old tables any more
drop trigger on_auth_user_created on auth.users;
drop policy "Portal users read task files" on storage.objects;
drop policy "Team add task files" on storage.objects;
drop policy "Team read task files" on storage.objects;

alter table public.adset_benchmarks rename to old_adset_benchmarks;
alter table public.adset_kpi_config rename to old_adset_kpi_config;
alter table public.assignment_rules rename to old_assignment_rules;
alter table public.audit_log rename to old_audit_log;
alter table public.campaign_benchmarks rename to old_campaign_benchmarks;
alter table public.campaign_kpi_config rename to old_campaign_kpi_config;
alter table public.campaign_settings_snapshots rename to old_campaign_settings_snapshots;
alter table public.clients rename to old_clients;
alter table public.crm_backup_lead_calls rename to old_crm_backup_lead_calls;
alter table public.crm_backup_lead_follow_ups rename to old_crm_backup_lead_follow_ups;
alter table public.crm_backup_lead_meetings rename to old_crm_backup_lead_meetings;
alter table public.crm_backup_lead_notes rename to old_crm_backup_lead_notes;
alter table public.crm_backup_lead_tasks rename to old_crm_backup_lead_tasks;
alter table public.crm_backup_leads rename to old_crm_backup_leads;
alter table public.crm_migration_review rename to old_crm_migration_review;
alter table public.crm_picklists rename to old_crm_picklists;
alter table public.crm_saved_views rename to old_crm_saved_views;
alter table public.crm_settings rename to old_crm_settings;
alter table public.crm_user_preferences rename to old_crm_user_preferences;
alter table public.currencies rename to old_currencies;
alter table public.dev_project_team_members rename to old_dev_project_team_members;
alter table public.dev_projects rename to old_dev_projects;
alter table public.growth_ad_accounts rename to old_growth_ad_accounts;
alter table public.growth_ad_ad rename to old_growth_ad_ad;
alter table public.growth_ad_adset_daily_metrics rename to old_growth_ad_adset_daily_metrics;
alter table public.growth_ad_adsets rename to old_growth_ad_adsets;
alter table public.growth_ad_asset_group_daily_metrics rename to old_growth_ad_asset_group_daily_metrics;
alter table public.growth_ad_call_metrics rename to old_growth_ad_call_metrics;
alter table public.growth_ad_campaign_daily_metrics rename to old_growth_ad_campaign_daily_metrics;
alter table public.growth_ad_daily_metrics rename to old_growth_ad_daily_metrics;
alter table public.growth_job_runs rename to old_growth_job_runs;
alter table public.growth_organic_accounts rename to old_growth_organic_accounts;
alter table public.growth_organic_daily_followers rename to old_growth_organic_daily_followers;
alter table public.growth_organic_posts_metrics rename to old_growth_organic_posts_metrics;
alter table public.growth_organic_profiles rename to old_growth_organic_profiles;
alter table public.lead_attachments rename to old_lead_attachments;
alter table public.lead_calls rename to old_lead_calls;
alter table public.lead_follow_ups rename to old_lead_follow_ups;
alter table public.lead_meetings rename to old_lead_meetings;
alter table public.lead_notes rename to old_lead_notes;
alter table public.lead_stage_history rename to old_lead_stage_history;
alter table public.lead_tasks rename to old_lead_tasks;
alter table public.leads rename to old_leads;
alter table public.notifications rename to old_notifications;
alter table public.other_project_team_members rename to old_other_project_team_members;
alter table public.other_projects rename to old_other_projects;
alter table public.post_approval_requests rename to old_post_approval_requests;
alter table public.posts rename to old_posts;
alter table public.production_plan_items rename to old_production_plan_items;
alter table public.production_plan_team_members rename to old_production_plan_team_members;
alter table public.production_plans rename to old_production_plans;
alter table public.profiles rename to old_profiles;
alter table public.project_messages rename to old_project_messages;
alter table public.shoot_bookings rename to old_shoot_bookings;
alter table public.sm_project_team_members rename to old_sm_project_team_members;
alter table public.sm_projects rename to old_sm_projects;
alter table public.subtask_assignees rename to old_subtask_assignees;
alter table public.subtasks rename to old_subtasks;
alter table public.task_activity rename to old_task_activity;
alter table public.task_assignees rename to old_task_assignees;
alter table public.task_attachments rename to old_task_attachments;
alter table public.task_checklist_items rename to old_task_checklist_items;
alter table public.task_comment_reads rename to old_task_comment_reads;
alter table public.task_comments rename to old_task_comments;
alter table public.task_dependencies rename to old_task_dependencies;
alter table public.task_followers rename to old_task_followers;
alter view public.task_messages rename to old_task_messages;
alter table public.task_saved_views rename to old_task_saved_views;
alter table public.task_tags rename to old_task_tags;
alter table public.tasks rename to old_tasks;
alter table public.team_members rename to old_team_members;
alter table public.team_todos rename to old_team_todos;

-- Nobody can open them from outside
revoke all on
  public.old_adset_benchmarks,
  public.old_adset_kpi_config,
  public.old_assignment_rules,
  public.old_audit_log,
  public.old_campaign_benchmarks,
  public.old_campaign_kpi_config,
  public.old_campaign_settings_snapshots,
  public.old_clients,
  public.old_crm_backup_lead_calls,
  public.old_crm_backup_lead_follow_ups,
  public.old_crm_backup_lead_meetings,
  public.old_crm_backup_lead_notes,
  public.old_crm_backup_lead_tasks,
  public.old_crm_backup_leads,
  public.old_crm_migration_review,
  public.old_crm_picklists,
  public.old_crm_saved_views,
  public.old_crm_settings,
  public.old_crm_user_preferences,
  public.old_currencies,
  public.old_dev_project_team_members,
  public.old_dev_projects,
  public.old_growth_ad_accounts,
  public.old_growth_ad_ad,
  public.old_growth_ad_adset_daily_metrics,
  public.old_growth_ad_adsets,
  public.old_growth_ad_asset_group_daily_metrics,
  public.old_growth_ad_call_metrics,
  public.old_growth_ad_campaign_daily_metrics,
  public.old_growth_ad_daily_metrics,
  public.old_growth_job_runs,
  public.old_growth_organic_accounts,
  public.old_growth_organic_daily_followers,
  public.old_growth_organic_posts_metrics,
  public.old_growth_organic_profiles,
  public.old_lead_attachments,
  public.old_lead_calls,
  public.old_lead_follow_ups,
  public.old_lead_meetings,
  public.old_lead_notes,
  public.old_lead_stage_history,
  public.old_lead_tasks,
  public.old_leads,
  public.old_notifications,
  public.old_other_project_team_members,
  public.old_other_projects,
  public.old_post_approval_requests,
  public.old_posts,
  public.old_production_plan_items,
  public.old_production_plan_team_members,
  public.old_production_plans,
  public.old_profiles,
  public.old_project_messages,
  public.old_shoot_bookings,
  public.old_sm_project_team_members,
  public.old_sm_projects,
  public.old_subtask_assignees,
  public.old_subtasks,
  public.old_task_activity,
  public.old_task_assignees,
  public.old_task_attachments,
  public.old_task_checklist_items,
  public.old_task_comment_reads,
  public.old_task_comments,
  public.old_task_dependencies,
  public.old_task_followers,
  public.old_task_messages,
  public.old_task_saved_views,
  public.old_task_tags,
  public.old_tasks,
  public.old_team_members,
  public.old_team_todos
from anon, authenticated;
