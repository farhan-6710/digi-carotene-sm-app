# Database migrations (archive)

These files were applied by hand in the Supabase SQL Editor, before the project moved to the Supabase CLI. **Add no new files here.** New migrations go in [`supabase/migrations/`](../../supabase/migrations) via `bun run db:new <name>` and are applied with `bun run db:push` ([database.md](../../docs/engineering/database.md)). Do not edit these files.

## Brand-new Supabase project

Run **only** [`001_initial_schema.sql`](./001_initial_schema.sql) in the Supabase SQL Editor.

That file creates the full current schema (tables, RLS, triggers, auto-link by email, signup default `user` role).

## Existing project (already has tables)

Run only migrations you have **not** applied yet, in order:

| File | When to run |
|------|-------------|
| `002_rename_profiles_admin_role_to_staff.sql` | `profiles.role` still contains `'admin'` (renames it to `'team'`) |
| `003_rename_team_members_role_column.sql` | `team_members` still has column `role` (not `admin_team_role`) |
| `004_is_team_member_email_function.sql` | `is_team_member_email()` does not exist |
| `005_signup_default_user_role.sql` | Signup still creates `profiles.role = 'client'` |
| `006_profiles_team_member_id.sql` | `profiles.team_member_id` column missing |
| `007_reset_profile_on_team_member_delete.sql` | Deleting team members does not reset linked profiles |
| `008_reset_profile_on_client_delete_and_realtime.sql` | Client delete + instant profile sync (realtime) |
| `009_clients_email.sql` | `clients.email` column + unique index |
| `010_remove_portal_auto_link.sql` | Remove auto-link triggers/RPCs only (if an old 009 draft was applied) |
| `011_auto_link_profiles_by_email.sql` | DB triggers: link profile on team member / client save or signup |
| `012_rename_scheduled_to_to_be_posted.sql` | Rename `scheduled_date/time` → `to_be_posted_date/time`; clear stale posted fields |
| `013_post_approval_requests.sql` | Backdated post approval requests for executives |
| `015_ensure_profile_link_triggers.sql` | Re-create profile auto-link triggers + signup hook; ensure `link_profile_by_email` sets `profiles.role = 'team'` and grant its execute (idempotent) |
| `016_growth_and_analytics.sql` | Growth & Analytics tables (schema only, no seed data) with anon-accessible RLS |
| `017_growth_account_unique.sql` | Unique constraints on growth account Meta IDs |
| `018_instagram_growth_phase1.sql` | Drops legacy growth metric tables; adds `instagram_profiles` + `past_posts_metrics` (renamed in `028`) |
| `019_past_posts_reposts.sql` | Adds `reposts` column to `past_posts_metrics` |
| `020_past_posts_thumbnail.sql` | Adds `post_thumbnail` column to `past_posts_metrics` |
| `021_instagram_daily_followers.sql` | Daily follower gain per Instagram profile (backfill + cron) |
| `022_ad_campaign_metrics.sql` | Campaign daily metrics + currency on ad accounts |
| `023_ad_campaign_objective.sql` | Adds `objective` to campaign daily metrics |
| `024_ad_campaign_reach_cpm_frequency.sql` | Adds reach / CPM / frequency to campaign daily metrics |
| `025_ad_adset_tables.sql` | Ad set + ad master/daily metric tables |
| `026_posts_post_type.sql` | Posts `post_type` column |
| `027_growth_account_client_link.sql` | Adds nullable `client_id` FK to organic + ad account tables |
| `028_rename_growth_tables.sql` | Renames Growth tables to `growth_organic_*` / `growth_ads_*` prefixes |
| `029_production_plans.sql` | Adds `production_plans` table for the Production Planner feature |
| `030_production_plan_items.sql` | Moves approvals onto `production_plan_items`; drops plan-level approval columns |
| `031_production_plan_assignees.sql` | Adds `manager_id` + `shoot_incharge_id` on `production_plans` |
| `032_production_plans_shoot_date.sql` | Renames `production_plans.start_date` → `shoot_date` |
| `033_notifications.sql` | Team inbox `notifications` (approval alerts + post digests) |
| `034_clients_projects_is_active.sql` | Adds `is_active` on `clients` and `projects` |
| `035_production_plan_team_members.sql` | Extra team on a production plan (`ended_at` for history) |
| `036_production_plan_items_script_and_client_approval.sql` | Renames `item_notes` → `script`; adds `reference_link` + `client_approval` |
| `037_share_tokens.sql` | `share_token` on projects + production plans; public fetch RPCs |
| `038_drop_shared_plan_approval_rpc.sql` | Drops unused share-link approval RPC (approvals stay in the client portal) |
| `039_ensure_share_token_rpc.sql` | Drops unused `ensure_share_token` if it was created |
| `040_tasks.sql` | `tasks` + `task_tags`; project-scoped task management |
| `041_notifications_task_type.sql` | Extends `notifications.notification_type` with `'task'` |
| `042_tasks_eta.sql` | Adds required `eta_date` + `eta_time`; drops `is_blocker` |
| `043_task_messages.sql` | Simple task chat messages (`task_messages`) |
| `044_clients_primary_contact_name.sql` | Adds `primary_contact_name` on clients |
| `045_tasks_client_id.sql` | Adds nullable `client_id` on tasks |
| `046_clients_secondary_contact_and_task_assignee.sql` | Secondary contact on clients; task assignee can be client |
| `047_tasks_priority_low_medium_high.sql` | Task priority: `low` \| `medium` \| `high` |
| `048_leads.sql` | CRM `leads` table (name, company, email, phone, industry, lead score, status, lead source) |
| `049_leads_industry_score_enums.sql` | If you already ran the first 048: add industry + lead_score; expand status/source enums |
| `050_task_dependency_client.sql` | Optional `tasks.dependency_client_id` so a project client can be a task dependency |
| `060_lead_tasks_eta.sql` | ETA fields on lead tasks |
| `061_team_todos.sql` | Team dashboard personal todos |
| `062_leads_tags.sql` | Free-form `tags text[]` on leads |
| `063_notifications_task_digest_type.sql` | Adds `task_digest` to `notifications.notification_type` |
| `064_other_projects.sql` | `other_projects` + `other_project_team_members` |
| `065_drop_dev_projects_tech_stack.sql` | Drops `tech_stack` from `dev_projects` |
| `076_growth_ads_accounts_platform_google.sql` | Meta/Google platform + Google creds on ad accounts table (then named `growth_ads_accounts`) |
| `077_rename_growth_ads_accounts_to_ad_accounts.sql` | Renames `growth_ads_accounts` → `growth_ad_accounts` |
| `078_google_ads_campaign_type_metrics.sql` | Google campaign-type KPI columns + asset-group / call metric tables |
| `079_rename_login_customer_id_to_manager_id.sql` | Renames `growth_ad_accounts.login_customer_id` → `manager_id` |
| `080_google_ads_local_action_metrics.sql` | Local/Call location-asset action columns on campaign daily metrics |
| `081_rename_growth_ads_tables_to_ad.sql` | Renames remaining `growth_ads_*` → `growth_ad_*` (creative master/daily → `growth_ad_ad` / `growth_ad_ad_daily_metrics`) |
| `082_rename_growth_ad_ad_daily_metrics.sql` | Renames `growth_ad_ad_daily_metrics` → `growth_ad_daily_metrics` |
| `096_production_plans_client_scoped_rls.sql` | Production plans + items: team full access; clients read own plans/items and update items (client approval) |
| `097_shoot_bookings.sql` | `shoot_bookings` (client-picked date + start/end), no-overlap exclusion constraint, RLS, `fetch_shoot_busy_slots` |
| `098_shoot_booking_team_edit.sql` | Team can read shoot bookings; only admin/manager (`is_shoot_booking_editor`) can update them |
| `099_shoot_booking_travel_buffer.sql` | Overlap rule now reserves 30 min after each booking for travel |
| `100_end_seats_on_inactive_projects.sql` | Ends team seats on SM, dev and other projects that are already inactive |
| `101_rename_sm_project_team_members.sql` | `project_team_members` → `sm_project_team_members` (matches dev/other) |
| `102_end_seats_on_completed_dev_projects.sql` | Ends team seats on dev projects that are already completed |
| `103_sales_roles.sql` | Sales CRM: `sales_manager` / `sales_executive` roles, `team_members.on_leave`, CRM role helper functions |
| `104_crm_settings_and_picklists.sql` | Sales CRM: picklists (seeded), `crm_settings`, `assignment_rules`, saved views, user preferences |
| `105_sales_crm_schema.sql` | Sales CRM: lead stage/owner/follow-up columns, client account fields, `lead_stage_history`, `audit_log`, activity columns |
| `106_sales_crm_data_migration.sql` | Sales CRM: maps old status/score/source to stages (backs up first, re-runnable) |
| `107_sales_crm_triggers.sql` | Sales CRM: owner + assignment rules, stage rules, history, audit, notifications, follow-up sync |
| `108_sales_crm_rls.sql` | Sales CRM: role-based RLS for leads and children, settings, audit; tightens `clients` RLS |
| `109_sales_crm_functions.sql` | Sales CRM: duplicates, bulk update, merge, convert-to-client, reminder/digest/purge cron functions |
| `110_growth_accounts_rls.sql` | Growth account rows (tokens): team full access, clients read own rows, no anon access. Rotate tokens after applying |
| `111_crm_revamp.sql` | CRM revamp: `crm_picklists.category`, `crm_settings.cold_after_days`, agency sources and lost reasons. Run **before** deploying the CRM revamp build |
| `112_drop_crm_default_member.sql` | Drops `crm_settings.default_member_id` if an earlier draft added it. Skip on databases that never had it |

### Sales CRM (103–109) — run order and manual steps

Full checklist: [`docs/product/sales-crm.md`](../../docs/product/sales-crm.md#manual-setup). In short:

1. Take a database backup (Supabase → Database → Backups).
2. Run `103` → `104` → `105` in order.
3. Make sure at least one admin team member exists (106 uses the oldest admin as the fallback owner),
   or set `crm_settings.fallback_owner_id` now.
4. Run `106`, then the commented verify queries at its bottom. Review `crm_migration_review`.
5. Run `107` → `108` → `109`.
6. Deploy the frontend right away — `108` changes `clients` RLS and the old app expects lead `status`.

Also rename `team_members.admin_team_role` → `team_role` in Supabase (Table Editor or SQL) before running app code that expects `team_role`.

Skip any step that is already reflected in your database.

## Adding a new change

1. `bun run db:new <short_description>` creates `supabase/migrations/<timestamp>_<short_description>.sql`
2. Write the SQL with a header comment saying what it does, then `bun run db:push`
3. Update [`docs/engineering/database.md`](../../docs/engineering/database.md) if tables or relationships change.

Do **not** recreate monolithic setup/reset scripts.
