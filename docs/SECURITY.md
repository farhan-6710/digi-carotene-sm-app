# Security

Change anything here only with the owner's approval.

**The database decides.** The server checks too, to answer with a clear message. The app only shows or hides.

- The browser talks only to our server. It has no Supabase key. Only files open from Supabase, through [links](#files) that our server gives.
- The server queries Supabase with the login of the person who asks. It has no service role key.
- No policy for something means that nobody may do it. A new table needs its own policies, in `supabase/migrations/003_access.sql`.

## Organisations

Nobody sees or changes anything of another organisation.

- **Main tables** have `organisation_id`, which fills itself from the login. Their rule "Only own organisation" is restrictive: it counts on top of every other rule.
- **Other tables** belong to a row of a main table, such as a comment to its task. Their rules go through that row.
- **What a row names** (client, person, project) must be of the same organisation: the trigger `dc_check_same_organisation`, or an access rule.
- **An email** is in one list of one organisation in the whole app (`dc_check_email_is_free`). The message never says where it is used.
- **Admins** may change the name and contact details, not the task numbers or the pause.
- **A paused organisation:** the functions that say who is asking answer null, so nobody of it reaches anything and its share links show nothing. [How to pause](./DEPLOY.md#pause-an-organisation).
- **The owner of the app** is marked in `dc_profiles.is_app_owner`. Only SQL in the Supabase editor sets it: no screen, address or function does. Being admin of an organisation is not enough.
  - They see the page Organisations: name, contact email, date, status, and how many team members and clients. Nothing else of another organisation.
  - They pause and open organisations there, but never the one they belong to.
  - For everyone else that page and its addresses do not exist.
- **Deleting an organisation:** only its admin, by typing its exact name. Nobody can delete the organisation of the owner of the app, and none at all until an owner is marked. All its rows, files and its logo go, its people keep their login and land on "Access pending".

**A `security definer` function skips the access rules.** So each one must:

1. check who is asking, and that every row is of `dc_current_organisation_id()`. A helper that only other functions call may leave this to them
2. have `set search_path = public`
3. stand in the `revoke` list of `003_access.sql`, and in a `grant` only when the server calls it
4. have its call in `server/test/database/functions.test.js`

The tests in `server/test/database/` try every table and function as another organisation. A new one without test data or a call makes them fail.

### Keys of an organisation

- The Meta and Google Ads keys are in `dc_organisation_keys`, encrypted with AES-256-GCM (`server/lib/secretText.js`).
- Reading them needs `ORGANISATION_KEYS_SECRET`, which only the server has. The id of the organisation is part of the encryption, so a copied key is useless elsewhere.
- Only admins save, replace or remove a key. The server says only which ones are saved, never the key.
- A key can read the accounts of all clients of an agency. So the server takes the account id from our own row, read with the person's login, never from the browser.

## Login

Supabase Auth through the server's `/auth` routes, with email and password or Google. Everyone uses the same page, and **the email decides which portal of which organisation opens**.

1. A new login gets a row in `dc_profiles` with the role `user`.
2. `dc_link_profile_by_email` looks for the email in the team, then in the clients, and links it. It runs for a new login, and each time a team member or client is saved.
3. Someone in no list can wait ("Check again") or create an organisation. That needs a confirmed email.

| `dc_profiles.role` | Lands on |
|--------------------|----------|
| `team` | the first page that their role opens, else Account |
| `client` | `/client-portal`, while the client is active |
| `user` | `/user-portal` ("Access pending"), or `/create-organisation` |

| To do | How | Who |
|-------|-----|-----|
| Let a team member in | add them on the Team page with a role, then "Invite to portal" on their page. Or they sign up with that email or use Google | admin |
| Let a client in | add a portal email, then "Invite to portal" on the client page | who may edit the client |
| Move access to another email | change the email. The old login loses access at once | as above |
| Pause a client's portal | make the client inactive | as above |
| Take access away | delete the team member, or clear the portal email | as above |

- **Confirm email** stays on in Supabase: the email gives the access, so it must be proven.
- An invite link works once and sets no password. The person sets one on the Account page, or uses Google.
- On purpose there is no login for both portals, no switcher, and only one login per client.

## Team roles

Admins make the roles in Settings → Roles.

- `dc_roles.permissions` looks like `{ "projects": { "read": "own", "create": "all" } }`: a screen, an action, and `all` or `own`. The full list: `client/src/constants/roles/roleScreens.js`.
- **What is missing is not allowed.** Without `read` nothing else on that screen is allowed.
- Always open for the team: Account, General settings, Notifications, own to-dos.
- **The Admin role** (`is_admin`) may do everything and can't be edited or deleted. The last admin can't be deleted or lose the role.
- Only admins manage roles and team members, because changing an email gives the login to someone else.
- A role that people still have can't be deleted.

What `own` means. Update and delete `all` never reach further than what the role may read.

| Screen | Read | Update | Delete |
|--------|------|--------|--------|
| `projects` | manages it, works on it, or created it | created | created |
| `posts` | in a project of theirs, or created | created | created |
| `productionPlans` | manages it, is its shoot incharge, works on it, or created it | created | created |
| `clients` | client of a project or plan they can read, or created | created | created |
| `leads` | owns it, or nobody does | owns | owns |
| `tasks` | raised, reviews, does or follows it, its parent or a subtask, or works on its project | raised it, does it, or manages its project | manages its project, or raised it while it is To do |

What the table does not say:

- **Some rights belong to a person:** the shoot incharge gives their own approval and completes the shoot, the plan's manager completes it too, and the manager of a project or plan may share it. The manager approval, and answering for others, needs `productionPlans.approve`.
- A post for a past day needs `posts.approve`, else it becomes a request.
- A new benchmark waits for approval without `results.update`.
- `leads.read` also reads client rows, to match a lead with a client. The Clients screen stays closed.
- A report needs `reports.read` and the `read` of what it counts.
- A project manager needs a role with `projects.update`, a lead owner one with `leads.read`.
- A checklist item is seen only by who added it, admins included. So is the star of a lead.
- Rows from before the roles have no `created_by`, so nobody "created" them.

### Add a screen or an action

1. Name it in `client/src/constants/roles/roleScreens.js` and in `server/lib/permissionList.js`.
2. Write the policies with `(select dc_permission('projects', 'update'))`, which answers `'all'`, `'own'` or null. The `(select …)` makes it run once per query. Never name a role. A read rule with a slow check asks `dc_is_team_profile()` first, so a client skips it. A read rule of a long list never calls a function with a column of the row, because that runs for every row. It compares the column with a list: `project_id in (select dc_my_project_ids())`, or `task_id in (select id from dc_tasks)` for what belongs to a task. Write rules may call one, because they check few rows. Give adding, changing and deleting a rule each: a rule `for all` also runs for every read.
3. Check it in the controller: `can(member, "projects.update", project)`.
4. In the client ask only with `usePermission()`. A page names its permission in `teamRoutes.jsx`, as `handle: { permission: "projects.read" }`, and the same one in the sidebar or search list. A test compares them.
5. Existing roles do not have it yet. An admin switches it on.

## What the database allows

- **Clients** read their own client, projects, posts, plans, shoots and connected accounts, and tasks that are "Visible to client". They may change the client approval of a content, comment on those tasks and add files to them, book a shoot, cancel it before it starts, and update the numbers of their accounts.
- **Rules pick rows, not columns.** The triggers `dc_guard_assigned_work` and `dc_guard_plan_item_approvals` limit the columns.
- **The server picks the columns.** A row with fields for the team only is cut to what the client portal shows: the `PORTAL_FIELDS` lists, and `toClientTask` for tasks. A new field for clients goes into its list.
- **Files on tasks:** the row in `dc_task_files` decides. Who may read a task may read its files, and storage takes a file only from the person in its row. Nobody can replace one, and only a file without a row can be removed from storage.
- **Task status** changes only through `dc_task_transition`.
- **Notifications:** each is for one team member or one client, who reads only their own ones, without those about something they can't open. Only `read_at` can change.
- **Profiles:** everyone reads only their own. Only triggers write them.
- **Guests** reach no table, only the two share functions, `dc_intake_form` and `submit_website_lead`.

## The server

- `requireUser` checks the login on every route except `/health`, sign-in and `/share`.
- Browsers may call it, and logins may return, only from and to the addresses in `CLIENT_ORIGIN`.
- Limits for sign-in, share links, the intake form, Pulse, emails and new organisations: `lib/rateLimits.js`.
- Raw errors are logged, never sent. Tokens, passwords and request bodies are never logged.
- **Pulse** only reads, as the signed-in user.
- **Emails:** invites and alerts go only to addresses from our database. A client report goes to any address, so it needs `reports.read` and must be a real PDF. An alert never holds the text of a comment or a reason.
- **Share links** are view-only and show only named fields. An admin or the manager of the project or plan gets the link.
- **The intake form** gives a guest only the name, email and logo of the organisation. A link that is unknown or switched off and a paused organisation answer the same, and no answer says whether someone was a lead before. `dc_intake_form` checks every value and its length again, saves at most 20 leads in 10 minutes for each organisation, and leaves out bots, which fill in a hidden field. Who may change the CRM settings switches the form and makes a new link.
- **The live connection** takes only team members, and each hears only their own organisation.

## Files

Two storage buckets. Their rules stand in `003_access.sql`, on `storage.objects`, and the server uses storage with the login of the person.

| Bucket | Read | Write |
|--------|------|-------|
| `task-files`, private | through a signed link that works for 10 minutes, also for whoever gets the link | who may add files to the task |
| `organisation-logos`, public | everyone with the address | admins, only the one of their organisation |

- The server checks size and type, and sets the type itself. HTML and SVG are refused. Files open from the address of Supabase, never from ours, so nothing in them runs in our app.
- The browser gets links, never a key.

## Secrets

Every key and its place: [README](../README.md#keys). Never commit `.env*` or details of an open weakness. Local notes go into `*.private.md`, which Git ignores.
