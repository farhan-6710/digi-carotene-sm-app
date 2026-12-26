# Security

Change anything here only with the owner's approval.

## The rule

**The database decides.** The server and the database read the person's role again for each request. The server also checks, to answer with a clear message, and the app only shows or hides.

- The browser has no Supabase address or key. It talks only to our server.
- The server queries Supabase with the login of the person who asks, so row level security is always on. It has no service role key.
- No policy for something means: nobody may do it. A new table needs its own policies.

## Login

Supabase Auth, through the server's `/auth` routes: email and password, or Google. Everyone signs in on the same page, and **the email decides which portal opens**. What can go wrong: [EDGE_CASES](./EDGE_CASES.md#login-and-portals).

1. Sign up or sign in at `/auth`, or open an invite. A trigger creates `dc_profiles` with `role = user`.
2. `dc_link_profile_by_email` looks for the email in `dc_team_members`, then in `dc_clients`, and links the login. It runs for a new login, and each time a team member or client is added or saved.
3. The right portal opens. Someone who was waiting refreshes, or clicks "Refresh access".

| `dc_profiles.role` | Needs | Lands on |
|-----------------|-------|----------|
| `user` | nothing | `/user-portal`, "Access pending" |
| `team` | `team_member_id` | the first page of the sidebar that their role opens, else Account |
| `client` | `client_id`, and the client is active | `/client-portal` |

| To do | How | Who |
|-------|-----|-----|
| Let a team member in | Add them on the Team page and choose a role. They sign up with that email, or use Google | admin |
| Let a client in | Add a portal email, then "Invite to portal" on the client page. They can also sign up themselves | who may edit the client |
| Move access to another email | Change the email of the team member or client | as above |
| Pause a client's portal | Make the client inactive | as above |
| Take access away | Delete the team member, or clear the client's portal email | as above |

- **Confirm email** stays on in Supabase: the email gives the access, so it must be proven.
- Left out on purpose: one login for both portals, a portal switcher, separate sign-in pages, several logins for one client, invites for team members, and a "send again" button for the confirmation email.

## Team roles

Admins make the roles in Settings → Roles. `dc_team_members.role_id` names the role of a person.

- `dc_roles.permissions` looks like `{ "projects": { "read": "own", "create": "all" } }`: a screen, an action, and `"all"` or `"own"`. An action that is only on or off uses `"all"`. The list of screens and actions: `client/src/constants/shared/permissions.js`.
- **What is missing is not allowed.** Without `read` on a screen, nothing else on it is allowed. Without a role, nothing is.
- Always open for the team, also without a role: Account, General settings, Notifications and own to-dos.
- **The Admin role** (`is_admin`) may do everything, and nobody can edit or delete it. Several people can have it. The last admin can't be deleted or get another role.
- **Only admins** manage roles and team members, because changing an email gives someone else the login. So the screen Team has only `read`.
- A role that people still have can't be deleted.

### Whose is it

What "own" means. Update and delete "all" mean every row that their `read` allows, never more.

| Screen | Read | Update | Delete |
|--------|------|--------|--------|
| `projects` | they manage it, work on it (an active seat) or created it. Its name also through a task they see | created | created |
| `posts` | in a project of theirs, or created | created | created |
| `productionPlans` | they manage it, are its shoot incharge, work on it or created it | created | created |
| `clients` | the client of a project or plan they can read, or created | created | created |
| `leads` | they own it, or nobody does | own it | own it |
| `tasks` | raised it, reviews, does or follows it, its parent or a subtask, or works on its project | raised it, does it, or manages its project | manages its project, or raised it while it is To do |

A trigger writes `created_by` from the login. Rows from before the roles have none, so nobody "created" them.

### What the table does not say

- **Some rights belong to a person, not to a role:** the shoot incharge of a plan gives their own approval and completes the shoot, its manager completes the shoot, and the manager of a project or plan may share it. The manager approval, and answering for others, needs `productionPlans.approve`.
- A post for a past day needs `posts.approve`, else it becomes a request, but not when it comes from a plan. Requests are answered by whoever has `posts.approve` and can see the project.
- `leads.read` also reads the client rows, to match a lead with a client. The Clients screen stays closed.
- A report needs `reports.read` and the `read` of what it counts: posts, leads or results.
- A project manager needs a role with `projects.update`, a lead owner one with `leads.read`.
- A new benchmark waits for approval unless the person has `results.update`.
- A checklist item of a task belongs to who added it. Nobody else sees it, admins included.
- Clients can't read roles. `dc_fetch_admins()` gives them only the names of the admins.

### In the code

- **Database:** `(select dc_permission('projects', 'update'))` answers `'all'`, `'own'` or null, and `dc_is_admin()` says who is an admin. Call them inside `(select …)`, so they run once per query. No policy or function names a role.
- **Server:** `can(member, "projects.update", project)` from `lib/permissions.js`.
- **Client:** `usePermission()` is the only way to ask: `can("projects.create")`, `can("projects.update", project)`, `getScope("leads.read")`, `isAdmin`. `PermissionRoute` opens a page, `PermissionButton` and `PermissionLink` show a button or link.

**Add a screen or an action:**

1. Name it in `SCREENS` (`client/src/constants/shared/permissions.js`) and in `server/lib/permissionList.js`.
2. Write the policies with `dc_permission`, and the check in the controller.
3. For a page: `withPermission` in `teamRoutes.jsx`, and the same permission as `needs` in `teamSidebar.js` or `teamSearchPages.js`. `teamPages.test.js` compares them.
4. Existing roles do not have it yet. An admin switches it on.

## Row level security

All policies are in `supabase/migrations/003_access.sql`.

- **RLS picks rows, not columns.** The triggers `dc_guard_assigned_work` (projects, plans) and `dc_guard_plan_item_approvals` limit which columns a person may change.
- **Clients** read their own client row, projects, posts, plans, shoots and connected accounts, and tasks with "Visible to client". They may change only the client approval of a content, write comments on those tasks, book a shoot, cancel their own before it starts, and update the numbers of their own accounts. Every one of these rules goes through `dc_current_profile_client_id()`, which is null while the client is inactive.
- **Task status** changes only through `dc_task_transition`.
- **Notifications:** a member reads only their own, and only while they may open what it is about. They can change only `read_at`.
- **Profiles:** nobody writes them from outside, only the triggers and `dc_link_profile_by_email`.
- **Guests** reach no table. They can only call the two share functions, and the public website `submit_website_lead`.

## The server

- `requireUser` checks the login token against Supabase's public keys. Every route needs it, except `/health`, the sign-in routes and `/share`.
- Only the addresses in `CLIENT_ORIGIN` may call it from a browser, and email links and Google may return only there.
- Limits for sign-in, renewals, share links, Pulse and emails: `lib/rateLimits.js`.
- **Errors:** raw errors of the database, Meta, Google, Gemini and the mail server are logged and never sent. Tokens, passwords and request bodies are never logged. Supabase's login messages and the texts that our own database functions raise are passed on.
- **Keys** never reach the browser, a log or an error text. The Meta and Google keys can read every client's account, so the server first finds the account with the person's own login and takes its id from that row, never from the browser.
- **Pulse** only reads, always as the signed-in user, so it tells nobody more than the pages do. The model, the instructions and the tools come from the server.
- **Emails:** a portal invite goes to the email in the client's row and a meeting invite to addresses in `dc_team_members`, never to an address from the browser. A client report goes to any address, so it needs `reports.read`, and only a real PDF is sent. Typed text is escaped.
- **Email alerts** go only to addresses in `dc_team_members`, and only when the role of that person has the permission. A mention can reach someone who may not see the task, so emails about comments name only its key. No alert holds the text of a comment or a reason. After something a client did, the roles are not checked, because a client can't read them; those emails go only to the people of that task or plan.
- **Share links:** the token is made once and opens only the fields of that page. Only an admin or the manager of the project or plan gets it.
- **The live connection** (Socket.IO) takes only team members. Its messages have no content, and nobody can send through it.

## Secrets

Every key and where it lives: [README](../README.md#keys). Never commit `.env*`, `config.php` or details of a weakness that is not fixed (use `*.private.md`, which Git ignores). Admins use a company email with 2FA.
