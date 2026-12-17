# Security

Change anything here only with the owner's approval.

## Login

Supabase Auth: email and password, or Google. The session is kept by Supabase's default storage (`localStorage`).

1. Sign up or sign in at `/auth`. A trigger creates `profiles` with `role = user`.
2. `link_profile_by_email` (trigger, plus an RPC fallback) matches the email to `team_members` or `clients`.
3. The user refreshes (or clicks "Refresh access" on `/user-portal`) and lands in the right portal.

| `profiles.role` | Needs | Lands on |
|-----------------|-------|----------|
| `user` | — | `/user-portal` |
| `team` | `team_member_id` | `/team-portal` |
| `client` | `client_id` | `/client-portal` |

- Email confirmation is on (2026-12-17). Keep it on: a new login gets its role by matching its email to the roster. Auth emails go through Resend as Supabase custom SMTP, set in the dashboard.
- Facebook login is a placeholder; do not wire it to the Business Meta app. Google login uses a separate consumer OAuth app.
- The Account page sets, changes or removes a password (remove only if another identity remains). Reset uses the Supabase email.
- Deleting a team member or client resets linked profiles to `role = user`.

## Team roles

The database enforces `team_members.team_role` on every table (migrations 108 CRM, 118 tasks, 131 and 132 the rest). The UI mirrors the same rules in `shared/constants/roleAccess.ts` (sales: `salesRoleAccess.ts`) only to show or hide actions. Change both together.

| Role | Can change | Can read |
|------|------------|----------|
| `admin` | everything | everything |
| `manager` | clients; their projects (create, seats, delete) and those projects' posts; approvals on their plans; benchmarks | clients; assigned projects, posts and plans; all tasks |
| `sm_executive` (SM Executive) | posts and social links on assigned projects; content of assigned plans | assigned projects, posts and plans, and their clients |
| `editor` (Editor/Designer) | content of assigned plans | assigned projects, posts and plans, and their clients |
| `sales_manager`, `sales_executive` | Sales CRM | Sales CRM; clients (to match leads) |

Everyone also has their tasks, own to-dos and own notifications. Every role except sales uses Growth and reads shoot bookings.

- Assigned project: its `manager_id` or an active seat (`ended_at IS NULL`). Assigned plan: manager, shoot incharge or active seat.
- A project is also readable (name and details, not its posts) by anyone who can see one of its tasks.
- A manager creates only projects they manage; an admin creates any. A manager may hand a project over.
- An SM executive's backdated post needs an approval request; only an admin or the project manager approves it.
- Admin and manager can do whatever an SM executive or a person-role (such as shoot incharge) can: use `isAdminOrManagerRole`.
- Plan item approvals: Manager/Admin needs admin or manager; Client needs admin or manager, or the linked client; Shoot incharge needs admin, manager or that person.

## Row level security

**Team tasks** (migration 118):

- See: admins, managers, raiser, reviewer, project manager, project teammates, assignees, followers.
- Edit: admins, managers, project manager, raiser, assignees.
- Delete: admins, managers, project manager, or the raiser while To do.
- Status changes go through `task_transition`.

**Clients:**

- Read their own `clients` row, projects, SM posts and production plans.
- Change only the client approval on plan items.
- See tasks only when `client_visible` is on; read and write those comments; view subtasks without changing them.
- Read and create future shoot bookings, and cancel their own.
- Read their own Growth accounts.

**Other:**

- Helpers: `current_team_role()`, `is_delivery_team()` (all but sales), `my_project_ids()`, `my_plan_ids()`.
- RLS picks rows, not columns. Triggers `guard_assigned_work` (projects, plans) and `guard_plan_item_approvals` limit the columns a role, or a client, may change.
- `team_members`: only admins write. `profiles`: nobody writes from the browser; `link_profile_by_email` and the delete triggers do.
- Shoot bookings: only admin and manager update.
- Growth: rows follow their account. Team except sales: all accounts; a client: only their own, including saving metrics, because Refetch runs in the browser. Only admins and managers activate benchmarks.
- Growth account rows hold no tokens (migration 130). No app table is open to `anon` except `currencies`.
- `growth-proxy` adds the Meta and Google tokens: team users except sales may call any account, a client only an id of their own Growth account (checked through RLS). It removes tokens at every depth of a Meta reply and refuses queries that ask for `access_token` or set `method`.
- Share links: guests call `fetch_shared_project` / `fetch_shared_production_plan` with a token; no table access.

## Secrets

| Secret | Where |
|--------|-------|
| `supabase_url`, publishable key | `config.php`; public by design, the only values `public-config.php` sends |
| Supabase `service_role` key, Resend key | `config.php`; unused today, never sent to the browser (`.htaccess` blocks the folder) |
| `GEMINI_API_KEY` | Edge Function secrets |
| Meta system user token, Google Ads developer token and OAuth client ID, secret and refresh token | Edge Function secrets, used only by `growth-proxy` |
| FTP credentials | GitHub Actions secrets |

Never commit `.env*`, `config.php` or unfixed vulnerability details (use `*.private.md`, gitignored). Admins use a company email with 2FA.
