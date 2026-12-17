# Database

Postgres on **Supabase**. Hosted project ref: `zobqjcjljathvastszep` (Digi Carotene production).

## Migrations (V1 flow)

Files live in `supabase/migrations/` as `NNN_<name>.sql` (`112`, `113`, …). That number is the **version id**, not a clock time — so `db:status` shows the same value under Local, Remote, and Time.

**Why not timestamps?** `001`–`111` were applied by hand and archived; `112` is already applied on remote as version `112`. Renaming it would desync CLI history. Keep sequential numbers; one person ships schema at a time in V1.

1. Add the next numbered file (header comment: what it does). **Never edit** an applied file.
2. `bun run db:status` — Local and Remote should match after a push.
3. `bun run db:push` — applies pending files to production. Non-interactive / agent runs: `bun run db:push -- --yes`.
4. Supabase connector `apply_migration` is fine too (name = file name without `.sql`).

SQL rules: plain, simple SQL; flat tables and simple filters over RPCs and triggers (tasks are the exception, [D13](./task-management.md#decisions)). Schema and RLS changes need the owner's approval.

## CLI setup (once per machine)

```bash
bunx supabase login
bunx supabase link --project-ref zobqjcjljathvastszep   # asks for the database password
bun run db:status
```

`db:status` / `db:push` use bare `--remote` (the linked project). Link once per machine; that is what points CLI at prod.

No local Docker stack in V1 — no `config.toml` / `config.jsonc` required for push. `supabase/.temp/` is gitignored (CLI cache after link).

## History

- `001`–`111` in [`scripts/migrations/`](../scripts/migrations): hand-applied archive; add nothing new there.
- Fresh database: run archive `001_initial_schema.sql` (see its [README](../scripts/migrations/README.md)), then `bun run db:push` for `112+`.

---

## Domain

```
auth.users ──1:1── profiles
profiles.client_id ──► clients          (client portal)
profiles.team_member_id ──► team_members (team portal)

clients
  ├── sm_projects
  │     ├── manager_id ──► team_members
  │     ├── sm_project_team_members ──► team_members   (active when ended_at IS NULL)
  │     ├── posts
  │     └── tasks (sm_project_id) ──► …            XOR with Dev/Other
  ├── dev_projects
  │     ├── manager_id ──► team_members
  │     ├── dev_project_team_members ──► team_members
  │     └── tasks (dev_project_id) ──► …           XOR with SM/Other
  ├── other_projects
  │     ├── manager_id ──► team_members
  │     ├── other_project_team_members ──► team_members
  │     └── tasks (other_project_id) ──► …         XOR with SM/Dev
  ├── production_plans
  │     ├── manager_id / shoot_incharge_id ──► team_members
  │     ├── production_plan_team_members ──► team_members
  │     └── production_plan_items
  ├── shoot_bookings (production_plan_id optional)
  ├── growth_organic_accounts
  └── growth_ad_accounts

leads   (flat CRM table — not tied to a client in V1)
  ├── lead_notes
  ├── lead_attachments   (URL links)
  ├── lead_follow_ups    (date required, time optional; pending | didnt_respond | done)
  ├── lead_tasks
  ├── lead_meetings
  └── lead_calls
```

Domain rules (client, projects, posts, tasks): [PRD.md](./PRD.md). No SM project, no post.

---

## Tables (short)

| Table | Purpose |
|-------|---------|
| `profiles` | Auth user → portal (`role`: `team` / `client` / `user`) + `client_id` / `team_member_id` |
| `clients` | Brand registry (`is_active`, primary/secondary contact name + mobile) |
| `team_members` | Internal roster (`team_role`: `admin` / `manager` / `sm_executive` / `editor` / `sales_manager` / `sales_executive`) |
| `sm_projects` | Social media work + `socials` jsonb + `manager_id` + `start_date` / `eta_date` + `is_active` + `share_token` |
| `dev_projects` | Development work: description, repo/staging/prod URLs, `start_date` / `eta_date`, `is_active` |
| `other_projects` | Other client work: description, `start_date` / `eta_date`, `is_active` (no tech/URL fields) |
| `sm_project_team_members` | Extra people on an SM project; `ended_at` null = active. All `admin` team members are auto-assigned on create/update. |
| `dev_project_team_members` | Extra people on a development project; `ended_at` null = active. All `admin` team members are auto-assigned on create/update. |
| `other_project_team_members` | Extra people on an other project; `ended_at` null = active. All `admin` team members are auto-assigned on create/update. |
| `posts` | Calendar row (`to_be_posted_*`, `status`, `socials[]`, `post_links`) |
| `post_approval_requests` | Executive backdated posts waiting on manager/admin |
| `notifications` | Team inbox (`approval`, `post_digest`, `task`, `task_digest`) |
| `tasks` | Task on **one** of SM (`sm_project_id`), Dev (`dev_project_id`), or Other (`other_project_id`); raiser, multi-assignees, priority, due date (`due_at`), status |
| `task_checklist_items` | Checklist on a task |
| `task_dependencies` | Task blocked by another task |
| `task_followers` | People who follow a task (team only) |
| `task_activity` | Task change history, written by a database trigger; the app only reads it |
| `task_saved_views` | Saved All tasks views (URL query), private or shared with the team |
| `task_tags` | Unused since migration 116 (followers moved to `task_followers`) |
| `task_assignees` | Task assignees: teammate **or** client per row |
| `task_comments` | Task comments (was `task_messages`; a temporary view of that name remains until cleanup); `parent_comment_id` reply, `edited_at`, `deleted_at` soft delete; author is teammate **or** client (`author_team_member_id` / `author_client_id`) |
| `task_attachments` | Files on a task or one of its comments (`task_id`, `comment_id` null for task-level, `storage_path`, `file_name`, `mime_type`, `size_bytes`, `uploaded_by`, `deleted_at`). Read follows task access (clients too); add by anyone who can see the task; soft delete by the uploader or manager level (127) |
| Storage bucket `task-attachments` | Private, 50 MB per file (D15). Path `{task_id}/{uuid}-{file name}`; `storage.objects` policies check the task in the first path segment with `can_see_task` / `client_can_access_task` (read) and `can_see_task` (add). Files are never removed on delete (127) |
| `task_comment_reads` | When a team member last read a task's comments (`task_id`, `team_member_id`, `last_read_at`); own rows only. RPC `task_unread_counts(uuid[])` counts comments by others after it. `tasks` and `task_comments` are in the `supabase_realtime` publication (126) |
| `subtasks` | Unused since migration 116: a subtask is a `tasks` row with `parent_id` |
| `subtask_assignees` | Unused since migration 116 (rows copied to `task_assignees`) |
| `leads` | CRM leads: name, company, email, phone, `website`, `deal_type` (`retainer` / `one_time`: says whether `expected_value_monthly` is a monthly fee or a project total), industry, lead score (unused; win chance comes from the stage), status, lead source, tags (`text[]`), address. `source_detail` (129): which digicarotene.com form or popup created the lead (`website_contact_page`, `website_contact_popup`, `website_enquiry_popup`, `website_growth_audit_page`, `website_growth_audit_popup`, `website_quote_form`, `website_quote_popup`; null otherwise) and `source_url` (page URL the form was filled on), with `source = website_form`. The website writes only through RPC `submit_website_lead` (security definer, `anon` only): validates and length-limits fields, honeypot, one lead per email/phone per 10 min, max 20 website leads per 10 min, other answers saved as a lead note |
| `lead_notes` | Free-text notes on a lead |
| `lead_attachments` | URL links stored on a lead (optional label) |
| `lead_follow_ups` | Call-back schedule on a lead: date (required), time (optional), optional note, status (`pending` / `didnt_respond` / `done`) |
| `lead_tasks` | Lead follow-up task: title, description, priority, status, ETA date + time |
| `lead_meetings` | Lead meeting: from/to date+time, venue (`client_location` / `in_office` / `online`), status |
| `crm_picklists` | CRM dropdown values (source, industry, service, city, lost reason). `category` = source channel, or which closed stage offers a lost reason |
| `crm_settings` | One row: stage labels / order / win %, fallback owner, follow-up defaults, `cold_after_days` |
| `lead_calls` | Lead call: start date+time, duration minutes, status |
| `team_todos` | Personal dashboard to-dos per team member: title, description, ETA date+time, status |
| `production_plans` | Shoot plan per client + `share_token` |
| `production_plan_items` | Content in a plan: shoot date, context, content pillar, script, reference link, three approvals, shoot completed + optional notes |
| `production_plan_team_members` | Extra people on a plan. All `admin` team members are auto-assigned on create/update (unless they are already manager or shoot incharge). |
| `shoot_bookings` | Client-booked shoot slot: `shoot_date`, `start_time`, `end_time`, optional plan + notes, `status` (`booked` / `completed` / `cancelled`). Exclusion constraint: active bookings never overlap, and each one reserves 30 min after its end for travel (migration 099). |
| `growth_organic_*` | Connected IG/Page + post metrics + daily followers (`last_synced_at` on accounts) |
| `growth_ad_*` | Connected ad accounts + campaign / ad set / ad daily metrics (`last_synced_at` on accounts) |
| `campaign_kpi_config` / `campaign_benchmarks` | Learning Tab targets per **ad account + campaign** (`values` jsonb; frequency uses `frequency_min` / `frequency_max`) |
| `adset_kpi_config` / `adset_benchmarks` | Learning Tab targets per **ad account + adset** (parallel to campaign; denormalized `campaign_id` for nav) |

Types for the UI live in `src/features/<feature>/types/types.ts` — not duplicated here.

---

## RLS

Every table has RLS by portal and team role. Policies, roles and share-link functions: [SECURITY.md](./SECURITY.md#row-level-security). A new table needs its own policies; never `using (true)` for writes.

---

## First-time data

1. Sign up at `/auth?form-type=signup` → `profiles.role = user` → `/user-portal`.
2. Add that email as a **team member** (or **client**) → profile auto-links → refresh.
3. Clients → at least one **manager** team member → Projects → Posts.
4. Production plans and Growth accounts attach to a client.

Suggested setup order: **Clients → Team → Projects → Posts**.
