# Security

Auth, roles, data access and secrets. Change any of this only with the owner's approval.

## Login

Supabase Auth: email + password or Google. No custom session server.

1. Sign up / sign in at `/auth`. A trigger creates `profiles` with `role = user`.
2. `link_profile_by_email` (DB trigger, plus an app RPC fallback after saving a team member or client) matches the email to `team_members` or `clients`.
3. The user refreshes (or clicks "Refresh access" on `/user-portal`); `TeamRoute` / `ClientRoute` / `UserRoute` send them to the right portal.

| `profiles.role` | Needs | Lands on |
|-----------------|-------|----------|
| `user` | — | `/user-portal` |
| `team` | `team_member_id` | `/team-portal` |
| `client` | `client_id` | `/client-portal` |

- Email confirmation is off (V1). Facebook login is a placeholder; do not wire it to the Business Meta app. Portal Google login is a separate Consumer OAuth app.
- Passwords live only in `auth.users`. The Account page can set, change or remove a password (remove only if another identity, e.g. Google, remains). Reset uses the Supabase email; allow-list `/auth?form-type=reset-password`.
- Deleting a team member or client resets linked profiles to `role = user`.
- Code: `src/features/auth/`. Schema: `001_initial_schema.sql` (+ `011` / `015` for older DBs).

## Team roles (UI RBAC)

`team_members.team_role` drives the UI through `src/shared/utils/rbac.ts` (sales roles: `src/shared/utils/salesRoleAccess.ts`). Except for the Sales CRM, **Postgres RLS does not encode these roles**.

| Role | Full CRUD on | List scope |
|------|--------------|------------|
| `admin` | team, clients, projects, posts, production plans, tasks, leads | All |
| `manager` | clients, projects, posts, tasks, leads | Assigned projects / plans |
| `sm_executive` | posts, tasks (+ SM project social links only) | Assigned projects / plans |
| `editor` | posts, production plans | Assigned projects / plans |
| `sales_manager`, `sales_executive` | Sales CRM (see [sales-crm.md](../product/sales-crm.md)) | CRM only |

- UI labels: `sm_executive` → **SM Executive**; `editor` → **Editor/Designer**.
- **Assigned project** = project `manager_id` or an active seat (`*_project_team_members.ended_at IS NULL`). **Assigned plan** = plan manager, shoot incharge or an active plan seat. Assigned people edit plan content; creating/editing the plan record stays admin.
- **Admin/manager override:** wherever an SM executive or a person-role (e.g. shoot incharge) can act, `admin` and `manager` must be able to as well. Use `isAdminOrManagerRole(role)`.

Task visibility (team): admin all; manager role → tasks on assigned projects; project manager → all tasks on their projects; everyone else → raised by, assigned to, or dependency of them. Full edit: admin, manager role, the project's `manager_id`, or the raiser.

Plan item approvals: Manager/Admin dropdown → admin or manager; Client → admin/manager on team portal or the linked client; Shoot incharge → admin/manager or the plan's `shoot_incharge_id`. Shoot completed → admin/manager, plan manager or shoot incharge.

## Row Level Security (V1)

- **Team** (`profiles.role = 'team'`): full CRUD on operational tables.
- **Client**: SELECT own `clients` row, own SM/Dev/Other projects, posts under own SM projects, all tasks and subtasks on those projects (update subtask only if raiser/assignee), read/write own task messages, SELECT own production plans + items and UPDATE items (client approval, migration 096), SELECT/INSERT own future `shoot_bookings` and cancel own booked rows.
- **Shoot bookings**: team reads all; only admin/manager update (migration 098). Other clients' busy times come from `fetch_shoot_busy_slots` (times only).
- **Sales CRM**: role-based RLS on leads, children, settings and audit; also tightens `clients` (migration 108).
- **Growth tables**: the UI scopes by `client_id`.
- **PHP crons** use the `service_role` key and bypass RLS.

Share links: guests call `fetch_shared_project` / `fetch_shared_production_plan` with the token. These functions exist so guests can read one record without table access.

## Secrets

| Secret | Where it lives |
|--------|----------------|
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` | Local `.env`, GitHub Actions secrets. Public by design (anon key). |
| `VITE_GROWTH_PHP_BASE_URL` | Local `.env`, GitHub Actions secrets. Not a secret: browser-called PHP checks the Supabase session and team role. |
| Supabase `service_role` key, `cron_secret` (server crons only, never in `VITE_*`), Resend key | `public_html/php/config.php` (from `config.example.php`; gitignored, blocked by `scripts/php/.htaccess`) |
| `GEMINI_API_KEY` | Supabase Edge Function secrets (`supabase/functions/assistant`) |
| Meta system-user token, Google Ads developer token / OAuth client / refresh token | Stored per account in `growth_ad_accounts` / `growth_organic_accounts` |
| FTP credentials | GitHub Actions secrets |

Never commit `.env*` or `scripts/php/config.php`. Admins should use an `@digicarotene.com` email with 2FA on.

## Open findings

Kept outside this public repository. Ask the owner.
