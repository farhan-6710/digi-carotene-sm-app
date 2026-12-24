# Security

Change anything here only with the owner's approval.

## The server

The [Express server](./ARCHITECTURE.md#login) adds a check; it does not replace the ones below. The browser has no Supabase address or key.

- `requireUser` checks the login token against Supabase's public keys. Every route needs it, except `/health`, the sign-in routes and `/share`.
- The server queries Supabase with the caller's token, so every role and RLS rule on this page stays in force. It has no service role key.
- The one-click [test logins](./TEST_ACCOUNTS.md#sign-in-with-one-click) answer 404 unless `APP_ENV` is `development` and the request comes from the same computer. Never set `APP_ENV` or `TEST_ACCOUNTS` on Render. The live client is built without the button.
- Only the addresses in `CLIENT_ORIGIN` may call it from a browser, and email links and Google may return only there.
- Per address and 15 minutes: 100 sign-in requests, and 1,000 login renewals and 300 opened share links, each counted apart because a whole office shares one address. Per user and 15 minutes: 100 questions to Pulse, and 20 emails sent (meetings with attendees, portal invites and reports together).
- Portal invites: from the client page only an admin or manager, and the email comes from the client's row, never from the browser. The other invite goes out when a lead is converted, after the database allowed that.
- Emails: a meeting invite goes only to addresses in `dc_team_members`, read as the person who saves the meeting. A client report goes to any address, so only the team except sales may send one (`dc_is_delivery_team()`), and only a real PDF. Typed text is escaped. The key, the addresses, the content and the raw errors of the mail server are never logged or sent.
- The live connection (Socket.IO) checks the login token too, and only takes team members. Its one message, "tasks changed", has no content. It cannot be used to send anything to others.
- Task files: the server gives a link for one upload, or one that opens a file for ten minutes, only when Supabase allows the caller. Whoever has such a link can use it until it ends. The login token is never sent to the storage address.
- Supabase's own login messages (such as "Invalid login credentials") and the messages our own database functions raise are passed on. Other raw errors are logged and never sent; tokens, passwords and request bodies are never logged.
- Meta, Google and Gemini keys, and their raw errors, never leave the server. The Gemini key goes in a header, never in an address, and is taken out of what is logged.
- What the browser sends to Pulse is checked: the length, and only the parts of a chat that we know. The model, the instructions and the tools come from the server. The history itself comes from the browser, so it can be made up; that shows its sender nothing they may not see.
- `anon` keeps its RPC `submit_website_lead`: the public website calls it directly.

## Login

Supabase Auth, through the server's `/auth` routes: email and password, or Google. The browser keeps the session in `localStorage`. Everyone signs in on the same page, and the email decides which portal opens. What can go wrong: [EDGE_CASES](./EDGE_CASES.md#portal-management).

1. Sign up or sign in at `/auth`, or open an invite. A trigger creates `dc_profiles` with `role = user`.
2. `dc_link_profile_by_email` looks for the email in `dc_team_members`, then in `dc_clients`, and links the login. It runs for a new login, and each time a team member or client is added or saved.
3. The user lands in the right portal. Someone who was waiting refreshes, or clicks "Refresh access".

| `dc_profiles.role` | Needs | Lands on |
|-----------------|-------|----------|
| `user` | — | `/user-portal`, "Access pending" |
| `team` | `team_member_id` | `/team-portal` |
| `client` | `client_id`, and the client is active | `/client-portal` |

| To do | How | Who |
|-------|-----|-----|
| Let a team member in | Add them on the Team page. They sign up with that email, or use Google | admin |
| Let a client in | Add a portal email, then "Invite to portal" on the client page. They can also sign up themselves | admin, manager |
| Move access to another email | Change the email of the team member or client | as above |
| Pause a client's portal | Make the client inactive | admin, manager |
| Take access away | Delete the team member, or clear the client's portal email | as above |

- Email confirmation is on (2026-12-17). Keep it on: the email gives the access, so it must be proven.
- Google login uses its own consumer OAuth app.
- The Account page sets or changes a password. Reset uses the Supabase email.
- Left out on purpose: one login for both portals, a portal switcher, separate sign-in pages, several logins for one client, invites for team members, and a "send again" button for the confirmation email.

## Team roles

The database enforces `dc_team_members.team_role` on every table (`supabase/migrations/003_access.sql`). The UI mirrors the same rules in `constants/shared/roleAccess.js` (sales: `salesRoleAccess.js`) only to show or hide actions. Change both together.

| Role | Can change | Can read |
|------|------------|----------|
| `admin` | everything | everything |
| `manager` | clients; their projects (create, seats, delete) and those projects' posts; approvals on their plans; benchmarks | clients; assigned projects, posts and plans; all tasks |
| `sm_executive` (SM Executive) | posts and social links on assigned projects; content of assigned plans | assigned projects, posts and plans, and their clients |
| `editor` (Editor/Designer) | content of assigned plans | assigned projects, posts and plans, and their clients |
| `sales_manager`, `sales_executive` | Sales CRM | Sales CRM; clients (to match leads) |

Everyone also has their tasks, own to-dos and own notifications. Every role except sales uses Social media and Ads and reads shoot bookings.

Sales roles open only the addresses in `salesRoleAccess.js`; any other page of the team portal leads them to Follow-ups. The search in the header asks as the signed-in user, so it finds nothing that they may not read.

- Assigned project: its `manager_id` or an active seat (`ended_at IS NULL`). Assigned plan: manager, shoot incharge or active seat.
- A project is also readable (name and details, not its posts) by anyone who can see one of its tasks.
- A manager creates only projects they manage; an admin creates any. A manager may hand a project over.
- An SM executive's backdated post needs an approval request; only an admin or the project manager approves it.
- Admin and manager can do whatever an SM executive or a person-role (such as shoot incharge) can: use `isAdminOrManagerRole`.
- Plan item approvals: Manager/Admin needs admin or manager; Client needs admin or manager, or the linked client; Shoot incharge needs admin, manager or that person.

## Row level security

**Team tasks:**

- See: admins, managers, raiser, reviewer, project manager, project teammates, assignees, followers.
- Edit: admins, managers, project manager, raiser, assignees.
- Delete: admins, managers, project manager, or the raiser while To do.
- Status changes go through `dc_task_transition`.
- Checklist items: private to the person who added them. Only that person sees, ticks, edits or deletes them; adding needs the task's edit right.

**Clients:**

- Read their own `dc_clients` row, projects, SM posts and production plans.
- Change only the client approval on plan items.
- See tasks only when `client_visible` is on; read and write those comments; view subtasks without changing them.
- Read and create future shoot bookings, and cancel their own.
- Read their own social media and ad accounts.

**Other:**

- Helpers: `dc_current_team_role()`, `dc_is_delivery_team()` (all but sales), `dc_my_project_ids()`, `dc_my_plan_ids()`.
- RLS picks rows, not columns. Triggers `dc_guard_assigned_work` (projects, plans) and `dc_guard_plan_item_approvals` limit the columns a role, or a client, may change.
- Every client rule goes through `dc_current_profile_client_id()`, which is null while the client is inactive.
- `dc_team_members`: only admins write, and the server keeps at least one admin. `dc_profiles`: nobody writes from the browser; `dc_link_profile_by_email` and the triggers on `dc_team_members` and `dc_clients` do.
- Shoot bookings: only admin and manager update or delete. A client can cancel their own. The server adds: a client only before the shoot starts, and a finished or cancelled shoot keeps its status.
- Plan content moves to posts only through a team member, into one of their own projects of the same client. The server checks this.
- Growth: rows follow their account. Team except sales: all accounts; a client: only their own, including saving metrics, because Refetch saves as the signed-in user. Only admins and managers activate, approve, reject or dismiss benchmarks; the server reads the role from the login and RLS checks it again. Anyone who sees the account may propose one.
- Growth account rows hold no tokens. No table is open to `anon`: a guest can only call the share functions and `submit_website_lead`.
- The Meta and Google keys can read every client's account, so the server decides before each call. Connecting: the team except sales (`dc_is_delivery_team()`). Refetch and live numbers: an account the user can see through RLS; the id for Meta or Google comes from that row, never from the browser. A campaign, ad set or ad must belong to that account.
- The keys never reach the browser, a log or an error text. Meta wants its key in the address and repeats it in answers, so `callMeta` logs no address and takes the key out of every answer. The token of a Page stays on the server too.
- Pulse: the team except sales, and linked clients. The server checks this before it asks Gemini. Pulse only reads, and always as the signed-in user, so it can tell nobody more than the pages show them.
- The edge functions `growth-proxy` and `gemini-proxy` of the old site still exist until the clean-up, with the same access ([DEPLOY](./DEPLOY.md#what-to-remove-of-the-old-site)).
- Project chat: admins, the project's manager and active seats, and its client read and write. Everyone edits only their own messages; an admin may delete any.
- Share links: for a guest, the server calls `dc_fetch_shared_project` / `dc_fetch_shared_production_plan` with the token and the public key; no table access. Only an admin or the manager of the project or plan gets the token.

## Secrets

Every key and where it lives: [README](../README.md#keys). Never commit `.env*`, `config.php` or unfixed vulnerability details (use `*.private.md`, gitignored). Admins use a company email with 2FA.
