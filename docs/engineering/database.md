# Database

Postgres on **Supabase**. Migrations are plain SQL files in `supabase/migrations/`, numbered on from the hand-applied archive: `112_<name>.sql`, `113_<name>.sql`, …

1. Add the next numbered file (header comment: what it does).
2. Apply it with the Supabase connector (`apply_migration`, name = the file name without `.sql`), or `bun run db:push` with the CLI.
3. `bun run db:status` lists local vs applied migrations (CLI).

- **CLI one-time setup per machine:** `bunx supabase login`, then `bunx supabase link --project-ref <ref>` (asks for the database password).
- **History:** files `001`–`111` in [`scripts/migrations/`](../../scripts/migrations) were applied by hand before the CLI and are kept as an archive. A brand-new project runs `001_initial_schema.sql` (see its [README](../../scripts/migrations/README.md)) and then `bun run db:push`.
- **Never edit** an applied migration. Add a new one. SQL rules: [RULES.md §7](./RULES.md#7-sql-v1).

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

Domain rules (client, projects, posts, tasks): [PRD.md](../product/PRD.md#feature-rules). No SM project, no post.

---

## Tables (short)

| Table | Purpose |
|-------|---------|
| `profiles` | Auth user → portal (`role`: `team` / `client` / `user`) + `client_id` / `team_member_id` |
| `clients` | Brand registry (`is_active`, primary/secondary contact name + mobile) |
| `team_members` | Internal roster (`team_role`: `admin` / `manager` / `sm_executive` / `editor`) |
| `sm_projects` | Social media work + `socials` jsonb + `manager_id` + `start_date` / `eta_date` + `is_active` + `share_token` |
| `dev_projects` | Development work: description, repo/staging/prod URLs, `start_date` / `eta_date`, `is_active` |
| `other_projects` | Other client work: description, `start_date` / `eta_date`, `is_active` (no tech/URL fields) |
| `sm_project_team_members` | Extra people on an SM project; `ended_at` null = active. All `admin` team members are auto-assigned on create/update. |
| `dev_project_team_members` | Extra people on a development project; `ended_at` null = active. All `admin` team members are auto-assigned on create/update. |
| `other_project_team_members` | Extra people on an other project; `ended_at` null = active. All `admin` team members are auto-assigned on create/update. |
| `posts` | Calendar row (`to_be_posted_*`, `status`, `socials[]`, `post_links`) |
| `post_approval_requests` | Executive backdated posts waiting on manager/admin |
| `notifications` | Team inbox (`approval`, `post_digest`, `task`, `task_digest`) |
| `tasks` | Task on **one** of SM (`sm_project_id`), Dev (`dev_project_id`), or Other (`other_project_id`); raiser, multi-assignees, priority, ETA, status |
| `task_tags` | Task dependencies for extra teammates (`team_member_id`) |
| `task_assignees` | Task assignees: teammate **or** client per row |
| `task_messages` | Task chat; author is teammate **or** client (`author_team_member_id` / `author_client_id`) |
| `subtasks` | Nested under a task; title + description; creator XOR; multi-assignees via `subtask_assignees` |
| `subtask_assignees` | Subtask assignees: teammate **or** client per row |
| `leads` | CRM leads: name, company, email, phone, `website`, `deal_type` (`retainer` / `one_time`: says whether `expected_value_monthly` is a monthly fee or a project total), industry, lead score (unused; win chance comes from the stage), status, lead source, tags (`text[]`), address |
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

Policies, roles and share-link functions: [SECURITY.md](./SECURITY.md#row-level-security-v1).

---

## First-time data

1. Sign up at `/auth?form-type=signup` → `profiles.role = user` → `/user-portal`.
2. Add that email as a **team member** (or **client**) → profile auto-links → refresh.
3. Clients → at least one **manager** team member → Projects → Posts.
4. Production plans and Growth accounts attach to a client.

Suggested setup order: **Clients → Team → Projects → Posts**.
