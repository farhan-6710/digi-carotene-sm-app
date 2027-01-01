# Architecture

How it works, and what the code alone does not tell you. Who may do what: [SECURITY](./SECURITY.md). Where it runs: [DEPLOY](./DEPLOY.md).

```
Browser (React on Vercel)
  └─► Express server on Render ─┬─► Supabase: login, Postgres and files, always as the signed-in user
                                ├─► Meta and Google Ads: results
                                ├─► Gemini: Pulse, the assistant
                                └─► Resend: emails
```

## Code layout

```
client/
  brand_manifest.js   our name, contact, social links, logo files, SEO
  src/
    app/routes/   one table of pages for each portal
    pages/        one folder per portal (team/, client/), plus results/ (both portals), auth/, share/, site/ and user/
    components/   one folder per area, plus shared/, layout/ (the frame of every page) and ui/ (shadcn)
    services/     the API calls, one function per endpoint
    constants/    API.js, api-addresses/, routes/, query keys, options, texts
  src-tauri/      the desktop app
server/
  app.js          the checks for every request, and which address belongs to which route file
  routes/ controllers/   the addresses, and what each one does
  lib/            what the controllers share, with a folder for each larger area
  results/        Meta and Google calls, and the sync
  assistant/      Pulse: what it is told, its tools, the call to Gemini
  test/           database/ runs the migration files in a Postgres in memory
supabase/migrations/   the four files that build the database
```

- An area has the same folder name everywhere: `tasks`, `posts`, `leads`, `results` (Social media and Ads), `assistant` (Pulse), `site` (the website). The database says `dc_growth_…` for `results`.
- `@/` is `client/src/`. The brand is imported as `BRAND` from `@brand`.
- **The server can't read the client folder on Render.** So its brand values are a copy in `server/lib/brand.js`, and a test fails when they differ.
- `client/brandPlugin.js` makes `index.html`, the web manifest, the sitemap and `robots.txt` from the brand manifest at build time. Every address gets the same `index.html`, so it never names a client.
- The server knows only the page addresses that emails and Pulse link to: change them together with `constants/routes/`.
- `PortalRoute` leads everyone to their own portal, and `PermissionRoute` opens a page only for a role that may see it.
- The results pages serve both portals: `useResultsPortal` gives their addresses, titles and tabs.

## Organisations

- **Queries need no filter by organisation.** The database shows only own rows, and fills `organisation_id` of a new row by itself.
- **A new table with `organisation_id` needs a line in `dc_delete_organisation`**, before the tables it points to. A test fails without it.
- Deleting one has two steps: `dc_delete_organisation_files` deletes the rows of its files, so that the server may remove the files and the logo from storage. Then `dc_delete_organisation` deletes the rest. When storage fails, the organisation stays without its files, and trying again finishes it.
- Task keys count per organisation: `DC-` at Digi Carotene, `TASK-` everywhere else. In comments only these two become links.

## Login

- The browser keeps the session in `localStorage`, and all tabs follow it.
- `freshToken()` in `lib/axios.js` is the only place that renews a login. One tab at a time does it, because a renewal works once. Only a refused renewal signs out, never a lost connection.
- Email links work on any device. Google must finish in the browser where it started, except for the [desktop app](#desktop-app).
- When another person signs in, the query cache and the chats with Pulse are emptied.
- Signing out ends the login on every device. An open screen elsewhere works for at most an hour.

## Desktop app

The same client in a Tauri window. Building and testing it: [DEPLOY](./DEPLOY.md#desktop-app).

- `isDesktopApp()` in `utils/shared/platform.js` tells the two apart. The website never downloads the code for the desktop.
- **Google sign-in** happens in the browser, because Google refuses app windows. Google returns to `/auth/desktop-oauth-bridge` on the website, which opens `digicarotene://auth/callback?code=…`. The app trades the code for a session, together with a secret that only it has (`utils/auth/desktopSignIn.js`). Never put a token into that link.
- **A link that others open** starts with `getSiteOrigin()`, never with `window.location.origin`: the address of the window works only inside the app.
- **A new outside address** needs an entry in the `csp` of `tauri.conf.json`, and a new system call one in `capabilities/default.json`.
- `main.rs` opens outside links in the browser, and allows downloads, which macOS drops otherwise. Only the preview of a file on a task stays inside: `STORAGE_HOST` and the `frame-src` of the `csp` name its address.
- Unlike a browser tab, closing the window does not ask about unsaved changes.

## Data on the screen

- A query key starts with its area, so refreshing `["tasks"]` refreshes every list, page and number of tasks. Areas that hang together have one refresh function in `utils/`.
- Lists load everything once and filter in the browser, with the filters in the address. The page of a project loads only its own tasks: `GET /tasks?project_id=`. A list that someone groups, sorts by any column, adds up, exports or picks from needs all its rows.
- The audit log, Shoots and Meetings grow without end, so the server sends them in pages: `?page=` (the first is 0) with the filters, answered with `{ rows, total, page, page_count }`. `counts` holds the numbers of the choices above the list. Use `lib/getPage.js`, `useServerPage` and `ServerTablePagination`.
- The database returns at most 1,000 rows without saying so. Read longer lists with `getAllRows`.
- Two reads that do not need each other's answer run at the same time (`Promise.all`), also the one that asks who is signed in.
- **Several saves in a row are not one transaction.** The step that must not get lost comes last, and a new row is removed again when the next step fails. Converting a lead and bulk changes run in one database function.
- "Today" and "late" are decided in India time, on the server too.

## Live updates

After a change the server sends a short message without content to the team of the same organisation, and the client loads again what is on the screen. So each person still gets only what they may see.

| Message | After | Loads again |
|---------|-------|-------------|
| `tasks-changed` | a task, comment or file changes | tasks, notifications |
| `shoots-changed` | a shoot is booked, changed, completed, cancelled or deleted | shoots (also on the Dashboard), notifications |
| `notifications-changed` | leads get an owner; a plan or its content changes | notifications |
| `roles-changed` | a role, or someone's role, changes; the organisation is paused, opened or deleted | the profile first, then everything |

- Send it with `tellOrganisation(res.locals, "tasks-changed")`. Never use `io` in a controller: it reaches every organisation, and a test fails.
- Clients are not live: their notifications load when they open the app or come back to the tab. So do those of the team from the morning job.

## Projects, posts, plans and shoots

- Three kinds of projects, each with its own tables and controller: `sm`, `dev`, `other`.
- Every admin is always on the team of a project or plan, its manager never is. A seat is active while `ended_at` is null. Closing a project ends its seats, and reopening does not bring them back.
- Handing over a project saves the team first, because the old manager may lose access after the project is saved.
- `post_payload` of an approval request keeps old names such as `toBePostedOn`, because live rows hold them.
- A post without a time is late from the next day. Posts are compared with the server's clock.
- A content that a client wants changed is saved as `rejected`, the same as a rejection by the team.
- The shoot rules stand in `server/lib/shootSlots.js` and in the client's shoot constants: change both together. The database refuses overlaps and keeps the time for travel.
- A shared page shows only named fields. When a component there uses a new one, add it in `sharedPagesController.js`.

## Tasks

- A subtask is a task with a `parent_id`, so lists filter `parent_id is null`.
- 7:00 PM with `due_has_time` false means the end of the day.
- An edit sends the `version` it opened. Answer 409 means that someone saved in between, or with a `code`, which open items stop the completion.
- A deleted comment stays without its text while it has replies.
- A copy of a task has no files.

## Files

- An upload goes through the server, which holds it in memory. So it takes 5 at the same time (`lib/files/readUpload.js`), and the client sends one after the other. A file opens from Supabase, with a signed link.
- Limits and types stand only on the server (`taskFilesController.js`, `fileTypes.js`). The screen gets them together with the files.
- **Adding:** first the row in `dc_task_files`, then the file in storage, named `<organisation id>/<id of the row>`. When the server stops in between, the list shows a file that does not open: delete it and add it again.
- **Deleting:** only the row, also when the whole task or project is deleted. Then the server removes every file of the organisation without a row (`dc_leftover_task_files`), at most 1,000 at a time. When that fails it is only logged, and the next delete tries again.
- An organisation deleted in SQL leaves its files for good: empty its folder in the bucket `task-files`, and remove its logo, in the Supabase dashboard.
- **The logo** is one file for each organisation, named after its id. `logo_url` gets a new ending with each upload, so that no browser shows the old one.

## CRM

- `useCrmSettings()` gives the stages and picklists. Their keys never change, and unused ones are switched off, never deleted: leads and reports hold them.
- Saving a lead can answer `not_saved` (its follow-up or note failed), and converting `invite_failed`. The lead or client is there, so nobody should add it again.
- Stars are rows of `dc_lead_stars`, and each person reads only their own: `lead.stars` is empty or holds one.
- An import goes in groups of 200. When the connection is lost it stops and never sends a group twice.
- The first assignment rule that fits decides, so their order matters.
- `submit_website_lead` is a database function for the form of Digi Carotene's website. No code here calls it.
- `dc_intake_form` is the public form of every organisation: it says what the page shows, and with answers it makes the lead. The same person within 10 minutes stays one lead. Its owner gets the notification, but no email and no live message, because nobody is signed in.
- The sales funnel counts stage changes, not the stage of today.
- **Order of a list:** the column is `sort_order`, lowest first. Only the pipeline stages keep theirs in `dc_crm_settings.stage_config`. `PUT …/order` takes all ids, and `saveOrder` refuses it when someone added or deleted a row meanwhile.

## Notifications and email alerts

- Database triggers (`dc_notify_*`) write the notifications, never for the person who did it. One that fails never stops the change.
- The controllers send the emails with `emailTeam`, or `emailClientApproval` for a client, inside `sendInBackground`, because only the server has the key.

| `type` | When | Who | Email, if the role has |
|--------|------|-----|------------------------|
| `mention`, `reply` | a comment names someone or is answered | the people named, the author | `tasks.read` |
| `task_assigned` | someone is put on an open task | that person | `tasks.read` |
| `review_requested` | a task goes to review, or gets another reviewer then | the reviewer | `tasks.read` |
| `changes_requested` | the reviewer asks for changes | the assignees | `tasks.read` |
| `task_blocked` | a task becomes blocked | its creator, reviewer, project manager | — |
| `task_unblocked` | the last task it waited for is closed | the assignees | — |
| `task_due` | 09:00 on the day it is due, not when in review | the assignees | — |
| `plan_assigned` | someone joins a plan. Not the admins | that person | — |
| `plan_approved`, `content_rejected` | the last approval, or a rejection | manager, shoot incharge, team | `productionPlans.read` |
| `shoot_booked`, `shoot_moved`, `shoot_cancelled` | a shoot changes | who may change shoots, the shoot incharge | — |
| `lead_assigned` | leads get an owner | the new owner | `leads.read` |
| no notification | a post for a past day waits for approval | who may answer it | `posts.approve` |
| no notification | that request is answered | who asked | `posts.read` |
| no notification | an open meeting is deleted | its attendees | nothing |

**For clients:**

| `type` | When | Email |
|--------|------|-------|
| `approval_needed` | the team adds content, or asks again for its approval | yes, to the portal email of an active client |
| `shoot_booked`, `shoot_moved`, `shoot_cancelled`, `shoot_completed` | the team does it. Only clients book today | — |
| `comment` | the team comments on a task that is visible to the client. Not on a subtask: its page shows them no comments | — |

- Leads that one person gives to the same owner within 10 minutes are one notification with a `count`, and one email. A plan has one unread `approval_needed`, and at most one email in 10 minutes.
- A bulk change is one email per person.
- `task_due` comes from `pg_cron` at 03:30 UTC. Did it run? `select * from cron.job_run_details order by start_time desc limit 5;`
- **Limit: 100 people a day for each organisation** (`server/lib/emails/dailyEmailLimit.js`). Resend's free plan allows 100 emails a day and 3,000 a month for all organisations together.
- Port 2465, because Render blocks 465 and 587 on free servers.
- The calendar file is a `PUBLISH`, not a `REQUEST`: answers would go to an address that nobody reads.
- A failed invite or alert never undoes what was saved.

## Results and Pulse

- How numbers are loaded and stored: [CONNECT_META_AND_GOOGLE](./CONNECT_META_AND_GOOGLE.md#how-it-is-built).
- A new benchmark is always saved as waiting. For who may decide, the server then activates it. An ad has none of its own.
- A click rate target is a part of 1. Older saved values of 1 and more are read as percent.
- `dc_growth_benchmarks.item_id` is the id at Meta or Google. In the Instagram posts and followers, `account_id` is our id of the **profile**.
- **Pulse** asks Gemini, runs the tools it wants, and repeats until there is an answer, at most 8 times. A new tool needs its text and its function, both in `server/assistant/`.
- The model is free and fixed in `askGemini.js`. Each organisation uses its own key, from Settings → Organisation (`geminiKey.js`). Without one, or when Google refuses it, the answer says who can fix it and where. Chats live only in the browser.

## Database

Postgres on Supabase. Names start with `dc_`, except `submit_website_lead`.

```
organisations → organisation_keys, and every main table through organisation_id

auth.users → profiles → team_members → roles, or clients

clients
  ├── sm_projects, dev_projects, other_projects   (+ <kind>_project_team_members)
  │     ├── posts, post_approval_requests         (sm only)
  │     └── tasks → comments, files, …            (exactly one project)
  ├── production_plans → production_plan_items, production_plan_team_members
  ├── shoot_bookings
  └── growth_organic_accounts, growth_ad_accounts → numbers, benchmarks

leads → notes, calls, meetings, tasks, follow-ups, stage history, stars
notifications → one team member or one client, and a task, plan, shoot or lead
```

The database itself writes `dc_task_activity`, `dc_lead_stage_history`, `dc_audit_log` and `dc_notifications`.

## Use these before writing your own

UI parts: [DESIGN](./DESIGN.md#parts). Each file explains its own use.

| In the client | Use |
|---------------|-----|
| What the role may do | `usePermission`, `PermissionButton`, `PermissionLink` |
| The name and logo of the organisation | `useOrganisation` |
| Filter, tab or sort in the address; clear several at once; a period | `useUrlParam`; `useClearUrlParams`; `usePeriod` |
| Rows to pick and delete together | `useBulkSelection`, `useBulkSelectColumns` |
| Choices for a picker; the order of a list | `usePickerOptions`; `useSaveOrder` |
| The chosen account in the results pages | `useSelectedAdAccount`, `useSelectedSocialAccount` |
| A toast | `showToast` |

| In `server/lib/` | Use |
|------------------|-----|
| Who is signed in, and what they may do | `signedInUser.js`, `permissions.js` |
| A bad `:id` in the address | `router.param("id", checkId)` |
| A failed query | `.throwOnError()`; `handleErrors` logs it and answers |
| Clean text; dates in India | `cleanText.js`; `dates.js`, `indiaTime.js` |
| An error whose text people may read | `providerError` |
| A job that takes minutes | `sendSteps` |
| Get an uploaded file; after a delete that takes tasks with it | `files/readUpload.js`; `finishTaskDelete` |
| Send an email | `sendEmail`, with typed text through `escapeHtml` |
| Test without database, Meta or email | the `fake…` files in `server/test/` |

## Decisions

| Decision | Why |
|----------|-----|
| A server between browser and Supabase | one place for keys, rules and errors |
| The server queries as the signed-in user, not with a direct database connection | access rules, triggers and functions read the user from the login |
| Roles are rows that admins edit | a new role needs no developer |
| One database for all organisations | one schema, one deploy, one backup |
| One email belongs to one organisation | no switcher, and no doubt whose data someone sees |
| Each organisation has its own Meta and Google key | with a shared key an agency could connect the accounts of another one |
| Session in `localStorage` | the static site has no server of its own for `HttpOnly` cookies |
| Task keys per organisation, not per client | a key per client breaks when a task moves |
| No reminders or digests by email | they would run without a signed-in user |

## Surprises

- **The server must run as one instance.** Live connections, running syncs, uploads and email counts are in its memory.
- `bunfig.toml` sets `env = false`, so Bun loads no `.env` by itself. Only `bun run dev` and `bun run test-email` in `server/` name the file.
- `/health` sends no CORS headers: it is not for the browser.
- Recharts parts must be direct children of the chart.
- Post times in code and tests come from `constants/posts/postSchedule.js`.
