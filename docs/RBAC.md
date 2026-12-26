# Roles rebuild: plan and contract

Working paper for the rebuild. At the end its lasting parts move to SECURITY.md and ARCHITECTURE.md, and this file is deleted.
Emails are paused until the rebuild is done. Nothing goes to `main` until the owner asks.

## Before

Six fixed roles in a check on `dc_team_members.team_role`. The rules stand in five places that must agree by hand: RLS policies, SQL functions (`dc_is_task_manager`, `dc_is_delivery_team`, `dc_is_crm_*` and more), server checks on `team_role`, and in the client `roleAccess.js`, `crmRoleAccess.js` and `salesRoleAccess.js`. Clients, projects, plans and posts do not know who created them.

## The model

One table, one column, one question.

- `dc_roles`: `id uuid`, `name text` (unique, ignoring case), `is_admin boolean default false` (at most one row is true), `permissions jsonb default '{}'`, `created_at`, `updated_at`.
- `dc_team_members.role_id uuid null references dc_roles on delete restrict`. It replaces `team_role`. Null means: no role, no permissions.
- `created_by uuid references dc_team_members on delete set null` is new on `dc_clients`, `dc_sm_projects`, `dc_dev_projects`, `dc_other_projects`, `dc_production_plans`, `dc_posts`. A trigger sets it from the login on insert and keeps it on update; a value that was sent is ignored. Rows from before stay null, so nobody "created" them.
- `permissions` looks like `{ "projects": { "read": "own", "create": "all", "update": "own" } }`. A value is `"all"` or `"own"`. What is missing is not allowed. An action that is only on or off uses `"all"`. The list: `client/src/constants/shared/permissions.js` (words) and `server/lib/permissionList.js` (check).
- Without `read` on a screen, nothing else on it is allowed.
- **The Admin role** (`is_admin`) may do everything. Nobody can edit or delete it, and its `permissions` are not read. There can be several admins, never zero.
- **Only admins** manage roles, give roles, and add, change or delete team members: changing an email gives someone else the login. So `team` has only `read`.
- Always open for every team member, also without a role: Account, General settings, Notifications, own to-dos.

## Whose is it

| Screen | Read "own" | Update "own" | Delete "own" |
|---|---|---|---|
| tasks | raised, reviews, does, follows, a parent or subtask of those, or works on its project (the rules of today) | raised, does, or manages the project | manages the project, or raised it while it is To do |
| projects | manager, active seat or creator; name only also through a visible task | creator | creator |
| posts | in a project of theirs, or creator | creator | creator |
| productionPlans | manager, shoot incharge, active seat or creator | creator | creator |
| clients | client of a project or plan they can read, or creator | creator | creator |
| leads | owner, or a lead without an owner | owner | owner |

- Update and delete "all" means: every row that their read allows, never more.
- A task that is assigned to someone is not created by them.
- `leads.read` in any scope also lets a role read client rows, to match leads (the screen Clients stays closed).
- Rules about a person stay: a plan's shoot incharge gives their own approval and completes the shoot, a plan's manager completes the shoot, the manager of a project or plan may share it. The manager approval, and answering for others, needs `productionPlans.approve`.
- A post for a past day needs `posts.approve`, else it becomes an approval request (not for posts from a plan). Requests are answered by whoever has `posts.approve` and can see the project.
- Client portal, guests and `anon` keep exactly the access of today.

## The roles that exist on day one

They keep today's access as closely as the model allows, and can then be edited like any other role. Members keep their role.

| Role | Permissions |
|---|---|
| Admin | `is_admin` |
| Manager | dashboard; tasks all four, "all"; posts read own, create, update all, delete all, approve; productionPlans read own, contents, approve; shoots all three; clients all four, "all"; projects read own, create, update all, delete all, socials; results all three; reports |
| SM Executive | dashboard; tasks read, update, delete own, create; posts read own, create, update all, delete all; productionPlans read own, contents; shoots read; projects read own, socials; results read, create; reports |
| Editor/Designer | dashboard; tasks as SM Executive; posts read own; productionPlans read own, contents; shoots read; projects read own; results read, create; reports |
| Sales Manager | tasks as SM Executive; leads read all, create, update all, assign, import; crmSettings read |
| Sales Executive | tasks as SM Executive; leads read own, create, update own |

## Database functions

- `dc_is_admin() returns boolean`
- `dc_permission(p_screen text, p_action text) returns text`: `'all'`, `'own'` or null for the signed-in team member. Admin: `'all'`. Null without a role, and when the screen has no `read`.
- Both: `stable security definer`, `set search_path = public`. In policies call them as `(select ...)`, so they run once per query.
- `dc_current_team_role()` and the `dc_is_*` functions about roles go. No policy or function names a role.
- Every insert, update and delete policy asks `dc_permission`. The server checks too, for a clear message, but the database decides.

## API

- `GET /profile` adds `access: { role_id, role_name, is_admin, permissions }`, or `access: null` for a client or a login without a portal. A team member without a role gets `{ role_id: null, role_name: null, is_admin: false, permissions: {} }`. `team_role` is gone.
- Team members carry `role: { id, name, is_admin, permissions } | null` in place of `team_role`, and are saved with `role_id`. Clients of the agency see `role: null` (RLS). To ask what a colleague may do: `can(member.role, "projects.update")`.
- `GET /roles` (team): `[{ id, name, is_admin, permissions, member_count }]`, Admin first, then by name.
- `POST /roles`, `PUT /roles/:id`: `{ name, permissions }`, admins only, answers the role. `DELETE /roles/:id`: `{ success: true }`.
- Errors: 400 for a wrong name or permission, 403 for who is not an admin, 404, and 409 for a name that exists, the Admin role, a role that still has members ("3 people have this role. Give them another role first.") and the last admin.
- Rows of clients, projects, plans and posts carry `created_by`. Tasks have `created_by_team_member_id`, leads `owner_id`.
- After a role, or a member's role, was saved the server sends the live message `roles-changed` without content. The client then loads the profile and everything else again.
- Project manager choices: people whose role allows `projects.update`. Lead owner choices: `leads.read`. Server rules that used "admins" (put on every project and plan team, fallback lead owner) use `is_admin`.

## Client

- `usePermission()` from `hooks/shared/usePermission.js` is the only way to ask: `can("projects.create")`, `can("projects.update", project)`, `getScope("leads.read")`, `isAdmin`. The words of the screens come from `SCREENS`.
- `components/shared/PermissionButton.jsx` (session 3): a `Button` that is not there when `can(permission, record)` is false. For menu items use `can` directly.
- `components/auth/PermissionRoute.jsx` (session 2): opens a page only with a permission.
- Home page: the first screen of the sidebar that the role may open; without any, the Account page with a clear message.
- The old files (`rbac.js`, `roleAccess.js`, `crmRoleAccess.js`, `salesRoleAccess.js`, `usePermissions.js`) stay until the sessions are merged; nobody adds a new use. The coordinator deletes them.

## Sessions

Each on its own branch from `rbac`. Only the files listed; anything else is a message to the coordinator.

| # | Session | Owns |
|---|---|---|
| 1 | Database and server | `supabase/`, `server/` |
| 2 | Client foundation | `client/src/app/`, `providers/`, `lib/`, `hooks/auth/`, `hooks/shared/`, `components/auth/`, `components/layout/`, `components/settings/SettingsTabs.jsx`, `utils/layout/`, `utils/search/`, `utils/auth/`, `constants/layout/`, `constants/routes/`, `pages/user/`, tests `auth`, `layout`, `search`, `shared` |
| 3 | Buttons and pages | `components/shared/PermissionButton.jsx`, and the components, pages, utils, hooks and tests of tasks, posts, projects, clients, leads, CRM, production plans, shoots, growth, share, dashboard, notifications, analytics reports |
| 4 | Roles in Settings and Team | `components/roles/`, `components/team/`, `pages/team/RolesPage.jsx`, `TeamPage.jsx`, `TeamMemberDetailPage.jsx`, `AccountPage.jsx`, `components/account/`, `constants/team/`, `utils/team/`, `utils/roles/`, `services/roles/`, `services/team*`, `constants/api-addresses/`, `constants/shared/queryKeys.js`, `TeamReportPage.jsx` with `teamReportNumbers.js`, tests `team`, `roles`, `account` |
| 6 | Coordinator | merge, delete the old files, `docs/`, the full check |

Session 5 of the original plan is the email system. It is paused.
