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

- Email confirmation is still off; turning it on is in [TASKS.md](./TASKS.md). The app handles both settings. Auth emails go through Resend as Supabase custom SMTP, set in the dashboard.
- Facebook login is a placeholder; do not wire it to the Business Meta app. Google login uses a separate consumer OAuth app.
- The Account page sets, changes or removes a password (remove only if another identity remains). Reset uses the Supabase email.
- Deleting a team member or client resets linked profiles to `role = user`.

## Team roles

`team_members.team_role` drives the UI through `shared/utils/rbac.ts` (sales: `salesRoleAccess.ts`). The database enforces roles only for **tasks** and the **Sales CRM**; elsewhere any team user has full access through the API (accepted for V1).

| Role | Full access to (UI) | Sees |
|------|---------------------|------|
| `admin` | team, clients, projects, posts, plans, tasks, leads | all |
| `manager` | clients, projects, posts, tasks, leads | assigned projects and plans |
| `sm_executive` (SM Executive) | posts, tasks, SM project social links | assigned projects and plans |
| `editor` (Editor/Designer) | posts, production plans | assigned projects and plans |
| `sales_manager`, `sales_executive` | Sales CRM | CRM only |

- Assigned project: its `manager_id` or an active seat (`ended_at IS NULL`). Assigned plan: manager, shoot incharge or active seat.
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
- Approve plan items.
- See tasks only when `client_visible` is on; read and write those comments; view subtasks without changing them.
- Read and create future shoot bookings, and cancel their own.
- Read their own Growth accounts.

**Other:**

- Team profiles have full access to most operational tables.
- Shoot bookings: team reads; only admin and manager update.
- Growth account rows: no anonymous access (migration 110); they hold no tokens (migration 130).
- `growth-proxy` adds the Meta and Google tokens: team users may call any account, a client only an id of their own Growth account (checked through RLS). It removes tokens at every depth of a Meta reply and refuses queries that ask for `access_token` or set `method`.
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
