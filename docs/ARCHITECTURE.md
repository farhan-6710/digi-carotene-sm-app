# Architecture

How it works, and what you can't see from the code. Rules for new code: [RULES](./RULES.md). Who may do what: [SECURITY](./SECURITY.md). Where everything runs: [DEPLOY](./DEPLOY.md). What can go wrong: [EDGE_CASES](./EDGE_CASES.md).

```
Browser (React, static files on Vercel)
  └─► Express server on Render ─┬─► Supabase: logins, Postgres (as the signed-in user, so RLS applies)
                                ├─► Meta and Google Ads
                                ├─► Gemini: Pulse
                                └─► Resend: emails
```

## Code layout

```
client/
  brand_manifest.js   our own name, contact, social links, logo files, SEO
  src/
    app/          the router, and routes/: one route table for each portal
    pages/        one file per page
    components/   one folder per area, plus shared/, layout/ (the frame around every page) and ui/ (shadcn only)
    services/     the API calls, one function per endpoint
    constants/    API.js (addresses, one file per area in api-addresses/), routes, query keys, options and texts
    hooks/ utils/ providers/ lib/
  test/           Vitest tests, one folder per area
server/
  index.js        opens the port and the live connection
  app.js          the checks for every request, and which route file has which address
  routes/         addresses, one file per area: the list of all endpoints
  controllers/    what each address does
  lib/            what the controllers share
  growth/         Meta and Google calls, and the sync
  assistant/      Pulse: what it is told, its tools, and the call to Gemini
  test/           Vitest tests. database/ runs the four migration files in a Postgres in memory
supabase/         the four migration files
```

- An area has the same folder name everywhere: `tasks`, `posts`, `leads`, `growth` and so on. `growth` is Social media and Ads, `assistant` is Pulse, `site` is the public website.
- Imports across folders use `@/`. A page is loaded with `lazyPage`, each on its own line with a literal path.
- **Every address is built from `constants/routes/`,** never written by hand. The server knows only those that Pulse links to, in `assistantController`: change both together. An address without a page shows "Page not found"; there are no redirects from earlier addresses.
- `TeamRoute`, `ClientRoute` and `UserRoute` lead everyone to their own portal. The pages of `growth` serve both portals: `GrowthPortalContext` tells them their addresses and tabs.
- **Our brand** is in `client/brand_manifest.js`, except colours and fonts (`index.css`). App code imports `BRAND`. The server can't import it, because Render gives it only `server/`: it has the two values it needs in `lib/brand.js` (the name of Pulse, and our domain in the ids of calendar events), and a test fails when they differ.
- `index.html` gets its title, description and link preview from the brand manifest (`vite.config.js`). Every address gets this file, so it never names a client.

## Organisations

Every agency is an organisation (`dc_organisations`), with its own team, clients, roles, settings, keys and data. How the database keeps them apart: [SECURITY](./SECURITY.md#organisations).

- `POST /organisations` calls `dc_create_organisation`. In one transaction it makes the organisation, what it starts with (`dc_add_starting_data`: roles, CRM settings, picklists) and the person as its admin.
- **Most queries need no filter.** The database shows only rows of the own organisation, and `organisation_id` of a new row fills itself.
- The profile brings the id, name and logo: `useOrganisation()`. `GET /organisation` adds the contact details, which clients see on their Account page.
- **Whose name shows:** ours, "Digi Carotene", on the website, the sign-in page, the pages of people without a portal, and in the sidebar and the phone header of both portals, with the organisation in [the small line under it](./DESIGN.md#the-organisation). The organisation's in the browser tab, on shared pages, on the contact card, in the client report, in emails and calendar files, and to Pulse. The sender address of the emails stays ours too.
- **Task keys** count per organisation: `task_prefix` and the next number (`dc_set_task_key`). Digi Carotene has `DC-`, every other one `TASK-`. In comments only these two become links, so "COVID-19" stays text.
- Every organisation works in India time, and Pulse writes money in rupees.

## Login

- `lib/session.js` keeps the user and tokens in `localStorage` and tells every tab about a change. `AuthProvider` follows it, loads `GET /profile`, and empties the query cache when another person signs in.
- `freshToken()` in `lib/axios.js` is the only place that renews a login. Requests at the same moment share one renewal, and a browser lock lets one tab at a time do it. Only a refused renewal signs out; no connection, a 429 or a server fault keeps the login.
- **Email links** return tokens after the `#`, so they work on another device. **Google** returns a code that works only in the browser that started the sign-in. `finishAuthLink.js` handles both.
- `access` in the profile holds the role with its permissions, null for a client. A team member in a list carries `role` in the same shape, so `can(member.role, "projects.update")` asks about a colleague.

## Data on the screen

- The query key of a list starts with its area, so one refresh covers every list, page and number of it, in both portals. After a change call `refreshProjects`, `refreshPosts`, `refreshProductionPlans`, `refreshTasks` or `refreshGrowth`; for leads and shoots invalidate their key. After a change of a role or a team member's role everything loads again.
- Lists of leads and tasks load everything once and filter in the browser. The filters live in the address.
- **Several saves in a row are not one transaction.** So the order matters: the step that must not get lost comes last, and a new row is removed again when the step after it fails. Only "Convert to client" and what tasks and leads do in bulk run in one database function.

## Live updates

The server sends a message without content to every connected team member of the same organisation (`server/lib/socket.js`), and the client loads what is on the screen again (`client/src/lib/socket.js`). So row level security still decides what each person sees.

| Message | After | Loads again |
|---------|-------|-------------|
| `tasks-changed` | a change of a task or comment | tasks and notifications |
| `notifications-changed` | leads get an owner, or a plan, its content or a shoot changes | notifications |
| `roles-changed` | a role, or the role of a person, changes | first the profile, then everything else |

- A new endpoint that does one of these must send the message with `tellOrganisation(res.locals, "tasks-changed")`. Each connection is in the room of its organisation. Never use `io` in a controller, it reaches everyone: a test fails then.
- Messages within half a second cause one reload. After a lost connection everything loads once. Without a connection the app works as usual.
- Only changes through our server are live. A lead from the website, or the morning job, shows when the person comes back to the window.

## Projects, posts and plans

- Projects are of three kinds, each with its own tables, controller and service: `sm` (social media), `dev` (development) and `other`.
- **The team of a project or plan:** every admin is always on it, its manager never is. A seat is active while `ended_at` is null, and who leaves keeps the row as history.
- `GET /projects/<kind>` gives the person's own projects. `/projects/sm?all=true` also gives those they see only through a task.
- Posts are compared with the server's clock in India. The `post_payload` of an approval request keeps its old names, such as `toBePostedOn`: live rows hold it.
- Shoot times are decided by the server (`lib/shootSlots.js`). The calendar shows free times with the same numbers from `constants/shoot-bookings/shootBookings.js`: change both together.
- When a component on a shared page starts to use another field, add it in `sharedPagesController.js` too.

## Lists in an order of their own

People drag these lists into order: assignment rules, picklists, the contents of a plan and the checklist of a task.

- Each table has the column `sort_order`: the lowest number comes first. Another table that needs an order gets the same column.
- `PUT …/order` gets all ids of one list in their new order. `saveOrder` in `server/lib/sortOrder.js` checks them and writes only the rows that got another place. A new row goes last (`getNextPlace`).
- The pipeline stages have no column: their order is the order of the list in `dc_crm_settings.stage_config`.
- The first assignment rule that fits a lead decides, so there the order changes who gets it. The contents of a plan have the same order in the client portal and on the shared page.

## Dashboard and reports

- They count in the browser what the other areas load. Each part of the Dashboard loads and fails on its own.
- "Posts on time": posted on its planned day or before. A post of a past day that is not posted counts as not on time. This month is compared with the same days of the other month.
- More than three things of one kind are one row (`groupRows.js`). Its button opens the list with the same rule, so the numbers are the same.
- The clients report has its dates and statuses in the address, so it can be shared.
- The sales report counts in the browser, because the period follows its time zone. The funnel, Qualified, Won and Lost count stage changes, not the stage of today.

## Tasks

- A subtask is a task with a `parent_id`, so lists filter `parent_id is null`. It has the same addresses. The first assignee is the oldest row.
- `due_at` is the only due date. 7:00 PM means the end of the day (`due_has_time` is false).
- An edit sends the `version` the form was opened with. A 409 says that someone else saved in between, or with a `code` which open items stop a completion.
- The shape of a task is made only in `server/lib/taskRow.js`.
- A deleted comment stays in the list without its text while it has replies. Comments count as read one second after they are shown.

## Notifications

Triggers in the database write them (`dc_notify_*` in `002_functions.sql`), so no controller has to. One event makes one row for each person involved, never for the one who did it.

| `type` | When | Who gets it |
|--------|------|-------------|
| `mention` | a comment names someone. After an edit: only the names that are new | the people named |
| `reply` | a comment is answered | who wrote it, unless the answer mentions them |
| `task_assigned` | someone is put on an open task | that person |
| `review_requested` | a task goes to review, or gets another reviewer then | the reviewer |
| `changes_requested` | the reviewer asks for changes | the assignees |
| `task_blocked` | a task becomes blocked | who made it, its reviewer and the manager of its project |
| `task_unblocked` | the last task it waited for is done or cancelled | the assignees |
| `task_due` | at 09:00 in India on the day an open task is due, but not when it is in review | the assignees |
| `plan_assigned` | someone becomes manager or shoot incharge of a plan, or joins its team | that person. Not the admins, who are on every plan |
| `plan_approved` | the last approval that the plan waited for | its manager, shoot incharge and team, without those admins |
| `content_rejected` | one of the three approvals is rejected | the same people |
| `shoot_booked`, `shoot_moved`, `shoot_cancelled` | a shoot is booked, gets another time, or is cancelled | who may change shoots, and the shoot incharge of its plan |
| `lead_assigned` | leads get an owner | the new owner |

- The row holds no finished sentence: the words, icon and tab of each type are in `notificationTypes.js`.
- Leads from the same person within 10 minutes join the unread row and raise its `count`.
- A notification that fails never stops the change itself: the trigger only writes a warning.
- `task_due` comes from `pg_cron`, which runs `dc_notify_due_tasks` at 03:30 UTC. Did it run? `select * from cron.job_run_details order by start_time desc limit 5;` in the Supabase SQL Editor.
- The number on the bell is the unread ones and the posts to approve together.

## CRM

- `useCrmConfig()` gives every screen the stages and picklists. Their keys never change, because leads and reports hold them.
- Saving a lead answers `not_saved` when its follow-up or first note failed. Converting one answers `invite_failed` when only the invite failed.
- The server works out the international phone number of a lead (`lib/leadContact.js`). `POST /leads/duplicates` is a `POST`, so contact details stay out of the address.
- A card on the board moves at once. Its move is kept apart from the loaded leads (`useLeadBoardMove`), so a reload can't put it back while it saves.
- An import is checked in the browser and sent in groups of 200, one after the other.
- `submit_website_lead` is a database function for the form of Digi Carotene's website: it checks the fields and limits, and adds the lead to the organisation with the task prefix `DC`. The website in this repository does not call it.
- The first completed call or meeting sets when a lead was first contacted (`first_contacted_at`). A note does not.

## Social media and Ads

"Connect" and "Update numbers" make our server load the data and store it; the pages read the stored rows. The setup, the loading and its errors: [CONNECTED_ACCOUNTS](./CONNECTED_ACCOUNTS.md).

- A field has the name of its database column everywhere. `growthDays` is the only place that turns text into numbers.
- A benchmark is always saved as waiting. For who may decide, the server then activates it the same way as "Approve". An ad has none of its own: it uses the goal of its ad set and a default from its own history.
- A report is built in the browser from the numbers in its preview.

## Pulse

One question goes through `readQuestion` (checks), `buildInstructions` (what Pulse is told), `askGemini`, and `tools` (what Gemini wants to look up). `answerQuestion` repeats the last two until there is an answer, 8 times at most.

- The answer comes in parts, like a long job above.
- A new tool needs its text in `paidToolTexts` or `organicToolTexts`, and its function in `tools`. A tool that fails is an answer to Gemini, not an error on the screen.
- The chats live only in the browser: in the query cache, so an answer reaches its chat after the user went to another page, and in `sessionStorage`, so they survive a reload.
- "Start a new chat", a closed tab and a lost connection stop Gemini. Closing the panel does not.
- The model is free and fixed in `askGemini`. Its daily quota is shared by all organisations.

## Emails

The server sends meeting emails, Growth reports and email alerts with Nodemailer through Resend (`lib/sendEmail.js`). Login emails, portal invites too, come from Supabase.

An alert is one sentence with a button, only for the team, and never for the person who did it:

| When | Who gets it | Their role needs |
|------|-------------|------------------|
| someone is put on an open task | that person | `tasks.read` |
| a task is sent for review, or gets another reviewer then | the reviewer | `tasks.read` |
| the reviewer asks for changes | the assignees | `tasks.read` |
| a comment names someone, or is answered | the people named, and who wrote the comment | `tasks.read` |
| leads get a new owner, also when their old one is deleted from the team | the new owner | `leads.read` |
| a post for a past day waits for approval | who may answer it | `posts.approve` |
| that request is approved or rejected | who asked | `posts.read` |
| plan content is rejected, or the last approval of a plan is given | the manager, shoot incharge and team of the plan, without the admins who are on every plan | `productionPlans.read` |
| an open meeting that is not over is deleted | its attendees, also the person who deletes it | nothing |

- `emailTeam` sends them, always inside `sendInBackground`, so nobody waits for an email. One that fails is logged and never stops the change.
- The controllers send them, not the database, because only the server has the key. So a lead from the website and the morning job send no email. Blocked tasks, new seats on a plan and shoots are only in Notifications, to stay under the limit below.
- A bulk change is one email per person. Leads from the same person to the same owner are one email in 10 minutes. That time is kept in memory, so it needs one server.
- A comment emails each person once, also when a name is taken out and added again. That is kept in memory too.
- An import emails the new owners only when the person who imports may read all leads. The database would refuse to tell others who the owners are.
- The button opens the first address in `CLIENT_ORIGIN`.
- `bun run test-email you@example.com` in `server/` sends a test the same way.

About all emails:

- The calendar file is a `PUBLISH` file: "here is an event, add it". A `REQUEST` needs an organizer, and the answers would go to our sender address, which nobody reads.
- A report is sent as a form with a file, so the 1 MB limit of every other address stays. The PDF can be up to 5 MB.
- Port 2465, because Render blocks 465 and 587 on free servers.
- **Each organisation may email 100 people a day** (`lib/dailyEmailLimit.js`), counted by the day in India: alerts, meeting emails, reports and portal invites. Each address counts, also when the email fails later. An email that would go over the limit is not sent. The count is kept in memory, so a restart of the server sets it back.
- Resend's free plan stops at 100 emails a day and 3,000 a month for all organisations, together with the login emails when both use one account.

## Database

Postgres on Supabase, project `zobqjcjljathvastszep`. Every table and function name starts with `dc_`; only `submit_website_lead` does not, because it is called from outside by this name. The diagram leaves the `dc_` out.

```
organisations → organisation_keys, and every main table below through organisation_id

auth.users → profiles → team_members → roles (team portal), or clients (client portal)

clients
  ├── sm_projects, dev_projects, other_projects   (manager_id + <kind>_project_team_members seats)
  │     ├── posts, post_approval_requests         (SM only)
  │     └── tasks                                 (exactly one project)
  ├── production_plans → production_plan_items, production_plan_team_members
  ├── shoot_bookings
  └── growth_organic_accounts, growth_ad_accounts → metrics, benchmarks

leads → notes, calls, meetings, tasks, follow-ups, stage history

notifications → one team member, and a task (with its comment), a plan, a shoot or a lead
```

- `dc_task_activity`, `dc_lead_stage_history`, `dc_audit_log` and `dc_notifications` are written by the database; the app reads them.
- Names of roles, picklist values, task keys and connected accounts are unique in one organisation. Emails of team members and clients are unique in the whole app.
- `dc_shoot_bookings`: a constraint stops overlaps in one organisation and keeps 30 minutes free for travel.
- `dc_crm_settings` has one row for each organisation.
- `dc_growth_benchmarks`: `item_id` is the id at Meta or Google. `dc_growth_organic_posts` and `dc_growth_organic_daily_followers`: `account_id` is the Instagram **profile** id.
- `dc_leads.source_detail` is the website form.

## Use these before writing your own

UI components: [DESIGN](./DESIGN.md#components). In `client/src/`:

| Need | Use |
|------|-----|
| The organisation of the person: name and logo | `useOrganisation` |
| What the role may do | `usePermission`, `PermissionButton`, `PermissionLink` ([how](./SECURITY.md#in-the-code)) |
| Filter, tab or sort in the address | `useUrlParam` |
| Period filter | `usePeriod` with `PeriodPicker` |
| Save the order of a list that people drag | `useSaveOrder` with `SortableList` |
| Bulk select and delete in a table | `useBulkSelection`, `useBulkSelectColumns` |
| A list to pick from in a form or filter | `usePickerOptions`: a failed load gives one message, and opening the picker tries again |
| Toast; back to the last page; a link typed without `https://` | `showToast`, `goBack`, `toExternalUrl` |
| Lists and pages of the three kinds of projects | the parts in `components/projects/` |
| Task status change | `useChangeTaskStatus` with `ChangeTaskStatusDialogs` |
| Choose one team member | `TeamMemberSelect` |
| A date of the CRM, in India time | `formatIstDate`, `formatIstDateTime` |
| The chosen social media or ad account | `useGrowthSelectedOrganicAccount`, `useGrowthSelectedAdAccount` |
| Addresses of the results pages, in both portals | `useGrowthPaths` |
| "Update numbers" with its progress window | `useAccountRefetch` with `GrowthRefetchModal` |

In `server/lib/`:

| Need | Use |
|------|-----|
| Who is signed in, and what they may do | `getTeamMember`, `getTeamMemberId`, `getClientId` from `signedInUser`; `can`, `getScope` from `permissions` |
| The id or name of the own organisation | `getOrganisationId`, `getOrganisationName` from `organisation` |
| Tell the open screens of the organisation that something changed | `tellOrganisation` |
| An `:id` in the address | `router.param("id", checkId)`: a bad id is a 404. `isId` checks one value, `isIdList` a list |
| The order of a list | `saveOrder`, `getNextPlace` |
| A failed query | `.throwOnError()`. `handleErrors` logs it and answers. Catch it only for a text of your own |
| Read more than 1,000 rows | `getAllRows` |
| Trim text, save empty text as null | `cleanText`, `cleanEmail` |
| Check a date or an exact time; the day or moment in India | `dates`, `indiaTime` |
| Answer a long job in parts | `sendSteps` |
| Call Meta or Google Ads | `callMeta`, `callGoogle` in `server/growth/`. Never `fetch` yourself: these keep the key out of answers and logs |
| The Meta or Google Ads key of the organisation | `readKey` in `server/growth/` |
| Send an email | `sendEmail` with the `organisationId`, which counts for its daily limit. Typed text through `escapeHtml` |
| Email the team what someone did | `emailTeam` inside `sendInBackground` |
| An error of Meta, Google, Gemini or Resend, and our own keys | `providerError`, `getKey` |
| Test without the database or a provider | `fakeSupabase`, `fakeProviders`, `fakeEmail` in `server/test/` |

## Decisions

| Decision | Why |
|----------|-----|
| An Express server between the browser and Supabase (owner, 2026-12-22) | One place for keys, rules and errors, no edge functions, and the same patterns as DayFlow |
| The server queries Supabase as the signed-in user, not with plain SQL like DayFlow | The access rules, triggers and task and CRM functions all read the user from the login (`auth.uid()`). A direct database connection would skip them, and every rule would have to be written again |
| Roles are rows that admins edit, not names in the code | A new role needs no developer and no deploy |
| The database enforces roles; the UI only hides | Anyone can call the API directly |
| One database for all organisations, with `organisation_id` and one restrictive rule per table | One schema, one deploy and one backup. A database for each agency would mean running every change many times |
| One email belongs to one organisation | No switcher, and no doubt whose data someone sees. Someone who works for two agencies uses two emails |
| Our own keys only in the server's environment | The browser never gets one, a key change needs no new build of the client, and the public repo holds no values |
| Each organisation enters one Meta and one Google key, stored encrypted | One system user and one service account reach all clients of an agency, so no client gives a password. With a key for everyone, an agency could connect the accounts of another one |
| Login session in `localStorage` (owner, 2026-12-17) | A static site has no server of its own to set `HttpOnly` cookies; the browser sends the token with each request |
| Plain SQL and flat tables, except tasks and the CRM | Easier to read; those two need database functions and triggers for their workflow |
| Task keys count per organisation, not per client | A key per client breaks when a task moves |
| Subtasks one level deep; clients are never assignees; a CRM stage change asks only "Move to X?" | Not recorded |
| No reminders or digests by email since 2026-12-08 | They run without a signed-in user. Old code: `git log --diff-filter=D -- scripts/php scripts/migrations` |

## Gotchas

- `client/bunfig.toml` and `server/bunfig.toml` set `env = false`. Only Vite reads `client/.env`; `bun run dev` in `server/` names its file itself, so lint, tests and `bun run start` need none.
- `/health` sends no CORS headers: it is for Render and UptimeRobot, not for the browser.
- Supabase CLI 3 targets a local database by default; the `db:*` scripts pass `--remote`, and `--workdir ..` because `supabase/` is in the project root.
- Recharts children must be direct children of the chart.
- `cn` lets a later class win, so pass overrides last.
- Post times must come from `constants/posts/postSchedule.js`, in tests too.
