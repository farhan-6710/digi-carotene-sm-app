# Architecture

## Overview

A React app and our Express server. The browser talks only to the server. Rules for new code: [RULES.md](./RULES.md). Where everything runs, keys and deploys: [DEPLOY.md](./DEPLOY.md). Who may do what: [SECURITY.md](./SECURITY.md).

```
Browser (React, static files on Vercel)
  └─► Express server on Render ─┬─► Supabase: logins, Postgres (as the signed-in user, so RLS applies)
                                ├─► Meta and Google Ads
                                └─► Gemini: Pulse
```

```
client/src/
  app/          routes, one file per portal
  pages/        one file per page
  components/   one folder per area, plus shared/, layout/ and ui/ (shadcn)
  services/     the API calls, one function per endpoint
  constants/    API.js (addresses, one file per area in api-addresses/), query keys, options and texts
  hooks/ utils/ providers/ lib/
client/test/      Vitest tests of the logic with edge cases
server/
  index.js      opens the port and the live connection
  app.js        the server itself: the checks for every request, and which route file has which address
  routes/       addresses, one file per area
  controllers/  what each address does
  lib/          what the controllers share: requireUser, supabase, rateLimits, socket
  growth/       Meta and Google calls, and the sync
  assistant/    what Pulse is told, its tools, and the call to Gemini
  test/         Vitest tests of the server's logic
```

Local addresses: client `http://localhost:5173`, server `http://localhost:4000`. `bun run dev` in `server/` prints `Server running on http://localhost:4000`.

| Layer | Choice |
|-------|--------|
| UI | React 19, React Router 7, Tailwind 4, shadcn/ui, Recharts |
| Language, build | JavaScript, Vite 8, Bun |
| Backend | Supabase: Postgres, Auth |
| Server | Express 5 on Bun. No crons: the one timed job runs in the database ([due today](#notifications-and-to-dos)) |

## Login

| Address | Does |
|---------|------|
| `GET /health` | says that the server is awake |
| `POST /auth/login`, `/signup`, `/logout` | sign in, create an account, sign out on every device |
| `POST /auth/google`, `/exchange` | give Google's address, then trade its code for a session |
| `POST /auth/refresh` | renew the login |
| `GET /auth/user` | the user as Supabase knows them now, with their 2FA status |
| `POST /auth/password-reset`, `PUT /auth/password` | email a reset link, set or change the password |
| `GET /profile` | the profile with the team role. The client of an inactive client is left out |

Who gets into which portal: [SECURITY](./SECURITY.md#login).

- `lib/session.js` keeps the user and tokens in `localStorage` and tells every tab about a change. `AuthProvider` follows it, loads the profile with `useQuery`, and empties the query cache when another person signs in.
- `freshToken()` in `lib/axios.js` is the only place that renews a login. Requests at the same moment share one renewal, and a browser lock lets one tab at a time do it. Only a refused renewal signs out; no connection, a 429 or a server fault keeps the login.
- **Email links** (sign-up, invite, reset) return tokens after the `#`, so they work on another device. **Google** returns a code that works only in the browser that started the sign-in. `utils/auth/finishAuthLink.js` handles both, and an expired link: the sign-in page shows our own text, never one from the address.

## Clients and team members

| Address | Does |
|---------|------|
| `GET`, `POST /clients` | list and add clients |
| `GET`, `PUT`, `DELETE /clients/:id` | one client |
| `GET /clients/:id/history` | the newest 500 changes to a client |
| `POST /clients/:id/invite` | email the client a sign-in link for the portal: `{ redirect_to }` |
| `GET`, `POST /team-members` | list and add team members. `?ids=a,b` returns only those |
| `GET /team-members/admins` | id and name of the admins, also for the client portal |
| `GET`, `PUT`, `DELETE /team-members/:id` | one team member |

- Saving a client or a team member also links a login with the same email. If linking fails, the save stands and the server logs it.
- `DELETE /team-members/:id` answers 409 with the code `TEAM_MEMBER_STILL_LINKED` while other records point to the member. The app then asks a second time and sends `?force=true`, which hands the work to another member first. The steps are separate queries, not one transaction.
- The sales history on the client page is that of its lead: `GET /leads/:id/history` ([CRM](#crm)).

## Projects

There are three kinds, each with its own tables, controller and service: `sm` (social media), `dev` (development) and `other`.

| Address | Does |
|---------|------|
| `GET /projects/<kind>` | the member's own projects: all for an admin, else those they manage or work on. `?client_id=` gives the projects of one client, and `/projects/sm?all=true` every social media project they may open |
| `POST /projects/<kind>`, `GET`, `PUT`, `DELETE /projects/<kind>/:id` | add, read, change and delete a project |
| `PUT /projects/sm/:id/socials` | change only the social links, the one part an SM executive may change |
| `POST /projects/:kind/assignments`, `DELETE /projects/:kind/assignments/:id` | put a member on a project, and end that |
| `GET /team-members/:id/projects` | the projects a member works on, now and before, and those they manage |

- The team of a project: every admin is always on it, the manager never is. Someone who leaves keeps their row with an `ended_at`. Closing a project ends its whole team.
- An update changes the team first and then the project, because a manager who hands the project over may no longer change it afterwards. For the same reason the answer is `{ success: true }`, not the project. The steps are separate queries, not one transaction.
- Someone can read a project through one of its tasks. It is not in their list, and the project page says "Project not found."
- After any change, call `refreshProjects(queryClient)`: it refreshes the project pages, and the client and team member pages that show projects.

## Posts and approvals

| Address | Does |
|---------|------|
| `GET /posts` | the posts of the member's own projects: all for an admin. `?all=true` gives every post they may open. Filters: `project_id`, `client_id`, `from`, `to`, `status` |
| `POST /posts` | add a post. Answers the post, or `{ needs_approval: true }` when it became an approval request |
| `GET`, `PUT`, `DELETE /posts/:id` | one post |
| `PUT /posts/:id/status` | change only the status |
| `PUT /posts/status` | change the status of several posts: `{ ids, status }`. Answers `{ changed }` |
| `GET /post-approvals`, `GET /post-approvals/count` | the requests that wait for the member's review: all for an admin, else those of the projects they manage |
| `PUT /post-approvals/:id` | `{ status: "approved" }`, or `{ status: "rejected", rejection_reason }` |

- **India time decides.** The server compares a new post with its own clock in Asia/Kolkata (`lib/indiaTime.js`). An SM executive's post in the past becomes a request, which the admins and the project manager find on the Notifications page.
- Changing the status to posted saves the date and time of that moment; every other status clears them.
- `post_payload` of a request keeps its old shape, with names such as `toBePostedOn`: live rows hold it. Approving checks those values again.
- Approving first creates the post, then marks the request, but only while it is pending. When two people review at once, the second answer is 409 and its post is deleted again.
- `GET /posts` reads 1,000 rows at a time until it has them all (`lib/getAllRows.js`).
- The Add Posts page saves one by one. When one fails, the ones before it leave the page, so a second try does not add them twice.
- After any change, call `refreshPosts(queryClient)`: it refreshes the posts, the project pages, the bell and the approvals.
- `GET /posts/:id` also gives `plan_content`: the production plan content that the post was made from, or null.

## Production plans

| Address | Does |
|---------|------|
| `GET /production-plans` | the plans the user may open, with the approval states of their contents. `?client_id=` gives those of one client |
| `POST /production-plans`, `GET`, `PUT`, `DELETE /production-plans/:id` | add, read (with its contents), change and delete a plan |
| `DELETE /production-plans` | delete several: `{ ids }` |
| `POST /production-plans/:id/contents`, `PUT`, `DELETE /production-plans/contents/:id` | add, change and delete one piece of content. The content form never sends approvals |
| `POST /production-plans/contents/:id/post` | mark content as shot and put it in the calendar of Posts: `{ project_id, planned_for: { date, time } }` |
| `POST /production-plans/assignments`, `DELETE /production-plans/assignments/:id` | put a member on a plan, and end that |
| `GET /team-members/:id/production-plans` | the plans a member works on, manages or shoots |

- An update of content changes only what was sent. The client portal sends only the client approval.
- "Shoot completed" can be switched on only when all three approvals are approved. Taking back an approval later leaves it on. It asks for the day and time of the post, and one request marks the content as shot and creates the post. A shoot incharge who may not add posts (an editor) only marks it as shot; then someone who may add posts uses "Add to calendar". The same button comes back when the post is deleted.
- Moving content first creates the post, then marks the content, but only while it is not moved yet. When the mark fails, the post is deleted again.
- After any change, call `refreshProductionPlans(queryClient)`: it refreshes the plan pages, and the client and team member pages that show plans.

## Shoot bookings

| Address | Does |
|---------|------|
| `GET /shoot-bookings` | the shoots the user may see: all for the team, for a client their own |
| `GET /shoot-bookings/busy-slots` | the times that are taken, without names |
| `POST /shoot-bookings` | a client books a shoot |
| `PUT`, `DELETE /shoot-bookings/:id` | change the time or notes, and delete: admins and managers |
| `PUT /shoot-bookings/:id/status` | `{ status: "completed" }` or `{ status: "cancelled" }`, for a shoot that is still booked |

- **The server decides if a time is free**, in India time (`lib/shootSlots.js`): the studio hours, steps of 30 minutes, travel time between shoots, and 60 days ahead. The calendar uses the same numbers from `constants/shoot-bookings/shootBookings.js` to show only free times: change both together.
- A time that is not free is a 409. The form then clears the times and loads the taken ones again.
- Both query keys start with `shoot-bookings`, so one `invalidateQueries` refreshes the list and the calendar.

## Share links

An admin, or the manager of a social media project or production plan, copies a link that a guest opens without a login.

| Address | Does |
|---------|------|
| `GET /share/projects/:token` | the project and its posts, newest planned date first. No login |
| `GET /share/plans/:token` | the plan and its contents, oldest first. No login |
| `POST /projects/sm/:id/share-link`, `POST /production-plans/:id/share-link` | the token of the link: `{ share_token }` |

- The token is made the first time and then stays the same, so links that were sent out keep working. It is saved only while there is none, then read again: two people at the same moment get the same link.
- When a component on a shared page starts to use another field, add the field in `sharedPagesController.js` too.
- The shared pages send no login (`WITHOUT_LOGIN` in `lib/axios.js`), and their data stays when someone signs out (`forgetAccountData` in `lib/queryClient.js`). An old login in the browser therefore never stops them.

## Notifications and to-dos

| Address | Does |
|---------|------|
| `GET`, `POST /todos`, `PUT`, `DELETE /todos/:id` | the member's own to-dos |

| `GET /notifications` | the member's own: all unread ones and the 50 newest that were read |
| `GET /notifications/unread/count` | the number of unread ones: `{ count }` |
| `PUT /notifications`, `PUT /notifications/:id` | mark all, or one, as read |

The Notifications page shows the posts to approve, and below them the notifications. The number on the bell is both together.

**Triggers in the database write them** (`dc_notify_*` in `002_functions.sql`), so no controller has to. One event makes one row for each person involved, never for the one who did it:

| `type` | When | Who gets it |
|--------|------|-------------|
| `mention` | a comment names someone. After an edit: only the names that are new | the people named |
| `reply` | a comment is answered | who wrote it, unless the answer mentions them |
| `task_assigned` | someone is put on an open task | that person |
| `review_requested` | a task goes to review, or a task in review gets another reviewer | the reviewer |
| `changes_requested` | the reviewer asks for changes | the assignees |
| `task_blocked` | a task becomes blocked | who made the task, its reviewer and the manager of its project |
| `task_unblocked` | the last task it waited for is done or cancelled | the assignees |
| `task_due` | at 09:00 in India on the day an open task is due, but not when it is in review | the assignees |
| `plan_assigned` | someone becomes manager or shoot incharge of a plan, or joins its team | that person. Not the admins on the team, who are on every plan |
| `plan_approved` | the last approval of the last content of a plan | its manager, shoot incharge and team, without those admins |
| `content_rejected` | one of the three approvals of a content is rejected | the same people |
| `shoot_booked`, `shoot_moved`, `shoot_cancelled` | a shoot is booked, gets another time, or is cancelled | the admins and managers, and the shoot incharge of its plan |
| `lead_assigned` | leads get an owner: a new lead, a change, a bulk change, an import or the website | the new owner |

- **Many leads are one row.** Leads from the same person within 10 minutes join the unread row and raise its `count`.
- **Clients** have no Notifications page, so a mention of a client reaches nobody. A client can be the one who did it.
- A notification that fails never stops the change itself: the trigger only writes a warning.
- **`task_due` comes from a timed job,** not a trigger: `pg_cron` runs `dc_notify_due_tasks` at 03:30 UTC. It does not go through our server, so an open page shows it when the person comes back to the window. Did it run? `select * from cron.job_run_details order by start_time desc limit 5;` in the Supabase SQL Editor.
- A deleted plan or shoot takes its notifications with it.
- A deleted comment takes its notifications with it. The text of a comment is read from the comment, so an edit shows here too.
- Which rows a member sees: [SECURITY](./SECURITY.md#team-roles). Live updates: [Comments](#comments-and-live-updates).

A notification reaches the client in this shape:

| Field | Holds |
|-------|-------|
| `id`, `created_at` | which notification, and when |
| `read_at` | when it was read. Null means unread |
| `type` | `mention`, `reply`, `task_assigned`, `review_requested`, `changes_requested`, `task_blocked`, `task_unblocked`, `task_due`, `plan_assigned`, `plan_approved`, `content_rejected`, `shoot_booked`, `shoot_moved`, `shoot_cancelled` or `lead_assigned` |
| `actor` | who did it: `{ id, name }`. Null when nobody did, such as `task_unblocked` |
| `target` | what it is about: `{ type, id, label }`, for a task also its `key`, for a shoot its `shoot_date` and `start_time`, with the client as `label`. `type` is `task`, `plan`, `shoot`, `lead`, or `leads` for many at once, then without `id` and `label` |
| `text` | the comment, the reason or the title of the rejected content, else null |
| `count` | how many leads were given at once, else 1 |

The row holds no finished sentence: the words, icon and tab of each type are in `constants/notifications/notificationTypes.js`.

## Client portal

It has no addresses of its own: each page loads what it shows with the same services as the team portal, and the server gives a client only their own work.

- `useOwnClient` gives the client's own record. Without one, a page shows only why.
- The query keys start like those of the team portal (`posts`, `projects`, `production-plans`, `shoot-bookings`), so the same refresh functions work here.
- A detail page also checks that the record belongs to the client, and says "not found" otherwise.
- `GET /tasks/client` gives the client their tasks. The page of a task or subtask uses `GET /tasks/:idOrKey`, and shows only a subtask that belongs to the task in the address.
- [Results](#growth-accounts-and-ad-numbers) shows the accounts of this client only.

## Search

`GET /search?q=` answers `{ tasks, people, projects, clients, leads }`, a few of each, for the search in the header of the team portal. It reads as the signed-in user, so row level security leaves out what they may not see. Less than two letters finds nothing. The browser finds the pages itself, and in the client portal only those.

## Dashboard and Analytics & Reports

| Address | Does |
|---------|------|
| `GET /today/posts` | the member's own posts (all for an admin): of today, older ones that are not posted, and those with suggested changes |
| `GET /today/plans` | the member's own plans (all for an admin) with open contents or a coming shoot, with the approvals of each content |
| `GET /today/shoots` | the member's own shoots of today (all for an admin) that are not cancelled |

Everything else on the Dashboard, and all of Analytics & Reports, counts and sorts what the other areas load, mostly `GET /posts?all=true`.

- Each part of the Dashboard loads and fails on its own. A number that did not load shows "—", never 0.
- A part that shows every post or project the member may open uses its own query key (`ALL_POSTS`, `ALL_SM_PROJECTS`), apart from the member's own list. Both start with the same word, so one refresh covers both.
- The posts and team reports load their lists once. Changing the period loads nothing, and only a list that the open report needs can show an error.
- The clients report is in its address, so it can be shared: `/team-portal/analytics-reports/clients?from=2026-12-01&to=2026-12-31&status=posted,scheduled`. Only `from` means one day. The statuses filter what is already loaded.
- Only a member who may read leads sees and loads the two lead cards ([CRM](#crm)). Everyone else gets cards about their own work, so every role has four (`DashboardNumbers`).
- "Posts on time" (`utils/dashboard/postsOnTime.js`): a post is on time when it was posted on its planned day or before, so posting some minutes late does not count. A post of a past day that is not posted counts as not on time. This month is compared with the same days of the other month.
- "What needs you" joins approvals, tasks, plans, posts and late follow-ups (`utils/dashboard/needsYou.js`). What stands there is not repeated in "Today".
- More than three things of one kind are one row (`utils/dashboard/groupRows.js`). Its button opens the list of exactly those: `posts?show=late` or `changes`, `plans?show=approve` or `rejected`, `tasks?show=reviews`, `late` or `followed`, `follow-ups?owner=all`, and Notifications for approvals. These lists load the same data and use the same rule as the Dashboard, so the numbers are the same.

## CRM

| Address | Does |
|---------|------|
| `GET`, `PUT /crm-settings` | the settings with the values of all picklists. A save sends only what changed |
| `POST /crm-picklists`, `PUT /crm-picklists/:id` | add a value, or change its label, type or on/off |
| `PUT /crm-picklists/order` | the order of one picklist, with the id of every value |
| `GET`, `POST /assignment-rules`, `PUT`, `DELETE /assignment-rules/:id` | the rules that give new leads an owner |
| `PUT /assignment-rules/:id/status` | switch a rule on or off |
| `GET`, `PUT /crm-preferences` | the signed-in member's own list columns and alerts |
| `GET /sales-overview` | the leads, stage changes and activities behind Overview. `?from=` and `?to=` are exact times |
| `GET`, `POST /leads`, `PUT /leads/:id` | all leads the member may see; add or change one together with its next follow-up (and first note). `?deleted=1` gives the deleted ones, to admins only |
| `GET /leads/:id` | one lead with everything on its timeline |
| `PUT /leads/:id/follow-up`, `PUT /lead-follow-ups/:id` | change the next follow-up of a lead, or make one; reschedule one follow-up |
| `POST /leads/:id/notes`, `/calls`, `/meetings`, `/tasks` | add one to the timeline. A meeting must end after it starts, and also [invites its attendees by email](#emails) |
| `PUT`, `DELETE /lead-notes/:id` | change or delete a note: its author or an admin |
| `PUT /lead-activities/:kind/:id/status`, `DELETE /lead-activities/:kind/:id` | mark as done, or delete. The kind is a call, meeting, task or follow-up. A meeting also takes its `result` |
| `GET /lead-activities` | the tasks, meetings and calls of all leads, for the last tab of Follow-ups |
| `GET /lead-meetings` | every meeting, for Meetings |
| `PUT /lead-meetings/:id` | change a planned meeting and email its attendees |
| `GET /crm-today` | the work of one day: `?owner_id=` for one member, `?date=` for another day |
| `GET /leads/:id/matching-clients`, `POST /leads/:id/client` | clients that look like this lead; "Convert to client", with an invite when asked |
| `GET /leads/:id/history` | stage changes and notes, for the client page |
| `PUT /leads/:id/stage`, `PUT /leads/:id/owner` | move one lead, with the lost reason or deal value the stage needs; give it another owner |
| `PUT /leads/bulk` | stage, owner, tag, delete or restore for many leads. Answers how many changed |
| `POST /leads/duplicates` | leads and clients with the same phone or email. A `POST`, so the contact details stay out of the address |
| `POST /leads/merge` | move everything of another lead into this one |
| `POST /leads/import`, `POST /leads/import/log` | save up to 200 rows of a file; write the finished import in the audit log |
| `POST /leads/exports` | the stage dates for the file, and one line in the audit log |
| `GET`, `POST /crm-saved-views`, `DELETE /crm-saved-views/:id` | the member's own saved views of the list |
| `GET /leads/counts` | for the Dashboard: new in a period (`?from=`, `?to=`) and in the days before it (`?before_from=`, `?before_to=`), overdue now, and overdue since the period began. All are exact times from the browser. A sales executive gets only their own |
| `GET /leads/overdue-follow-ups/count` | the member's own, for the badge on the Dashboard |
| `GET /audit-log` | one page of 25 changes, for admins. Filters: `?actor=`, `?entity=`, `?action=`, `?from=`, `?to=`; the first page is `?page=0` |

- `useCrmConfig()` gives every screen the stages, picklists and their labels. It needs no provider: all screens share one query. It shows the default stages while the settings load, but the settings page shows no form without the real ones, because saving would overwrite them.
- `useCrmMembers()` gives the owner, assignee and attendee pickers and the names, from the same list as the Team page.
- On the settings page, what was typed stays until it is saved, also when the settings load again.
- Stage and picklist keys never change, because leads and reports hold them. A value is switched off, never deleted.
- The sales report counts in the browser (`utils/crm/salesMetrics.js`), because the period follows the time zone of the browser. Its links send the exact dates to the lead list in the same filter (`created=2026-11-01_2026-11-30`, `leadDateRange.js`). The funnel, Qualified, Won and Lost count stage changes, so their links set `reached` or `became`, and the list and the board then load the stage changes from the same `GET /sales-overview` (`useLeadHistoryFilter`). The activity trend loads its own range.
- Every list and number of leads has a query key that starts with `leads`: `invalidateQueries({ queryKey: QUERY_KEYS.LEADS })` refreshes the list, the board, the lead page, Follow-ups, Meetings, the cards on the Dashboard, the number in the sidebar and the sales report.
- The list and the board load all leads once and filter in the browser (`useMatchingLeads`). The filters live in the address (`useLeadListFilters`).
- Saving a lead answers `not_saved`: the lead is saved, but its follow-up or first note is not. The form then says which one is missing.
- The server works out the international phone number of a lead (`server/lib/leadContact.js`). The client only does so to show duplicates before an import.
- A card on the board moves at once. Its move is kept apart from the loaded leads (`useLeadBoardMove`), so a reload can't put it back while its dialog is open or it saves.
- An import is read and checked in the browser and sent in groups of 200, one after the other (`utils/crm/importInGroups.js`). A group that fails ends the import and is never sent again, because its rows may be saved. The summary and the file of failed rows say which rows are missing.
- Lead parts are in `components/leads/`. `LeadFormSheet` is shared with the New menu, `LeadImportSheet` with the CRM settings, `LeadStageChangeDialog` with the board, and `LogCallSheet`, `LeadNextStepDialog` and `CloseActivityDialog` with Follow-ups.
- The days of Follow-ups are days in India, also on a server in another time zone (`server/lib/indiaTime.js`).
- "Convert to client" is one database function, so it all happens or nothing does. The invite goes out after it: when only the invite fails, the client stays and the answer says `invite_failed`.

## Tasks

A subtask is a task with a parent, so changing, deleting and moving one to another status use the same addresses.

| Address | Does |
|---------|------|
| `GET /tasks` | the tasks the member works with, without subtasks, for All tasks and project pages |
| `GET /tasks/mine` | what one person is assigned, subtasks too, and what waits on their review. `?member_id=` shows a teammate, for admins and managers only |
| `GET /tasks/needs-attention` | the open tasks and subtasks for the Dashboard, and those to review |
| `GET /tasks/client` | the tasks a client sees, without subtasks |
| `GET /tasks/:idOrKey` | one task or subtask, by id or by key (`DC-12`, any case), with its `parent` |
| `POST /tasks/by-key` | key, title and status of the tasks behind the keys in a text |
| `GET /tasks/:id/subtasks`, `GET /tasks/:id/activity` | its subtasks, oldest first; its history, newest first |
| `GET`, `POST /tasks/:id/checklist`, `PUT`, `DELETE /task-checklist-items/:id` | the member's own checklist of a task |
| `POST /task-checklist-items/:id/subtask` | turn an item into a subtask. `item_removed` is false when the item could not be removed after that |
| `GET`, `POST /tasks/:id/dependencies`, `DELETE /task-dependencies/:id` | what blocks the task and what it blocks |
| `POST /tasks`, `POST /tasks/:id/subtasks` | create a task or a subtask |
| `PUT`, `DELETE /tasks/:id`, `DELETE /tasks` | change or delete one; delete several |
| `POST /tasks/:id/copy` | copy a task with its subtasks. `failed_subtasks` counts those that could not be copied |
| `PUT /tasks/:id/status`, `PUT /tasks/:id/due` | change the status; change the due time, with a reason when it is overdue |
| `PUT /tasks/bulk` | change many. Answers for each task if it worked, with its old values for "Undo" |
| `GET`, `POST /task-saved-views`, `DELETE /task-saved-views/:id` | the member's own saved views and those that teammates share |

- Every list of tasks and the open task have a query key that starts with `tasks`. After a change, call `refreshTasks(queryClient)`: it loads them again, with the unread numbers and comments. The checklist and the activity have their own keys: a change of a task does not change the checklist, and the key of the activity holds the version of the task.
- `OpenTask` loads one task by id or key and shows it, on the page and in the drawer. A missing task and one the person may not open give the same "Task not found."
- The title and the priority are saved at once with the new value on screen. A failed save puts the old value back.
- The lists load everything once and filter in the browser. The filters live in the address (`useTaskListFilters`).
- An edit sends the `version` the form was opened with. When someone else saved in between, the answer is a 409 and nothing is saved.
- A completion that open blockers or subtasks stop is a 409 whose `code` names them. The dialog then offers only what the role may do.
- A new task whose people can't be saved is removed again, so trying again never makes a second one.
- Due times are saved as one moment (`due_at`). 7:00 PM means the end of the day (`due_has_time` is false).
- The shape of a task is made in one place, `server/lib/taskRow.js`.

### Comments and live updates

| Address | Does |
|---------|------|
| `GET`, `POST /tasks/:id/comments`, `PUT`, `DELETE /task-comments/:id` | read, write, edit and delete. A deleted comment stays in the list without its text, so its replies keep their place |
| `POST /tasks/unread` | the number of unread comments of each task in a list: `{ task id: number }` |
| `PUT /tasks/:id/last-read` | mark the comments of a task as read now |

- `TaskComments` shows them in both portals: the box to write, then the newest comment first, each with its replies. `CommentForm` is the same box for a new comment, a reply and a change.
- The author comes from the login: the team member, else the client. The ids of the people named with @ are saved with the comment.
- A task key such as `DC-12` in a comment is a link with the status of the task. All keys are one question (`POST /tasks/by-key`); when it fails, they stay plain links.
- **Unread:** comments of others after the last read time. Comments count as read one second after they are shown. Clients have no unread numbers.
- **Live updates:** after a change of a task or comment the server sends `tasks-changed`, and when leads get an owner or a plan, its content or a shoot changes `notifications-changed`, both without any content, to every connected team member (`server/lib/socket.js`). The client then loads what is on the screen again, so row level security still decides what each person sees. Many messages within half a second cause one reload.
- `listenForChanges()` in `client/src/lib/socket.js` opens the connection with the team portal (`TeamLayout`) and closes it with it. `tasks-changed` loads tasks and notifications again, `notifications-changed` only notifications. After a lost connection everything loads once. Without a connection the app works as usual.
- A new endpoint that changes what a task list or the open task shows must call `io.emit("tasks-changed")`; one that gives leads an owner or changes a plan or shoot, `io.emit("notifications-changed")`. Only changes through our server are seen live: a lead from the website shows when the person comes back to the window.

## Code layers

Paths here are inside `client/`.

Every area: `page or component → useQuery / useMutation → service → our server` ([RULES](./RULES.md#client)).

| Folder in `src/` | Holds |
|------------------|-------|
| `app/` | the router and `app/routes/`: `team-routes`, `client-routes` and `public-routes`, one route table each. A page is loaded on its own line with `lazyPage`. The social media and ads pages are in `teamRoutes`, and the client portal takes them from there |
| `pages/` | one file per page: `team`, `client`, `user`, `site`, `auth`, `share`, and `crm` and `growth` for the two big areas |
| `components/<area>/` | what the pages show. `shared/` is used by several areas, `layout/` is the frame around every page (sidebar, header, phone bar), `ui/` holds shadcn files only |
| `hooks/<area>/`, `utils/<area>/`, `constants/<area>/` | the logic, helpers, options and texts of an area. Page addresses are in `constants/routes/` |
| `services/<area>/` | every external call |
| `providers/` | React contexts and their providers |
| `lib/` | `cn` for class names, `axios`, `session`, `queryClient` and `socket` |

- An area has the same folder name everywhere, in `client/test/` too: `account`, `analytics-reports`, `assistant` (Pulse), `auth`, `client-portal`, `clients`, `crm`, `dashboard`, `growth`, `layout`, `leads`, `notifications`, `posts` (with post approvals), `production-plans`, `projects` (social media, development and other), `settings`, `share`, `shared`, `shoot-bookings`, `site` (the public website), `tasks`, `team`, `todos`. Only `analytics-reports`, `crm`, `growth` and `site` have subfolders.
- One service function is one call to our API ([RULES](./RULES.md#client)).
- Imports across folders use `@/`.
- `TeamRoute`, `ClientRoute` and `UserRoute` redirect by `dc_profiles.role`. The pages of `growth` serve both portals: `GrowthPortalContext` tells them their addresses and tabs.
- **Every address is built from `constants/routes/`,** never written by hand. The server knows only those that Pulse links to, in `assistantController`: change both together.
- An address without a page shows "Page not found". There are no redirects from earlier addresses.
- `client/brand_manifest.js` is the source of truth for the brand: name, contact, social links, logo files, SEO. Not for colours and fonts, which are in `index.css`. App code imports `BRAND` from `@/constants/shared/brand`. The server can't import it, because Render gives it only `server/`: it has the three values it needs in `server/lib/brand.js`, and `server/test/brand.test.js` fails when they differ.

| Path | Portal | Pages |
|------|--------|------|
| `/`, `/about`, `/auth` | public | `site`, `auth` |
| `/team-portal/*` | team | `team`, `crm`, `growth`; sidebar links in `constants/layout/teamSidebar`, shown by role with `utils/layout/teamSidebar` |
| `/client-portal/*` | client | `client`, `growth`; sidebar links in `constants/layout/clientSidebar` |
| `/user-portal` | signed up, not linked yet | `user` |
| `/share/project/:token`, `/share/plan/:token` | guest | `share` |

## Use these before writing your own

`index.html` holds the title, description and link preview, filled from the brand manifest by the plugin in `vite.config.js`. Every address gets this file, so it never names a client and has no `og:url`. `main.jsx` sets the short title of the tab, and `usePageInfo` the title of a page.

UI components: [DESIGN.md](./DESIGN.md).

| Need | Use |
|------|-----|
| Filter, tab or sort in the URL | `hooks/shared/useUrlParam` |
| Bulk select and delete in a table | `hooks/shared/`: `useBulkSelection`, `useBulkSelectColumns` |
| Toast | `utils/shared/showToast` |
| A link typed without `https://` | `toExternalUrl` in `utils/shared/externalUrl` |
| A list to pick from in a form or filter | `hooks/shared/usePickerOptions`: a failed load gives one message, and opening the picker tries again |
| Period filter: All, quick periods or own dates | `hooks/shared/usePeriod` with `PeriodPicker` |
| Back to the last page, or to a list | `utils/shared/goBack` |
| SM, dev and other projects | `ProjectsList`, `ProjectDetailsCard`, `DeleteProjectDialog` and the `Project…Field` parts in `components/projects/`; `refreshProjects` |
| Task status change | `hooks/tasks/useChangeTaskStatus` with `ChangeTaskStatusDialogs` |
| After any change of a task | `utils/tasks/refreshTasks` |
| Live updates of tasks and notifications | Nothing to do: `TeamLayout` listens for every page. Use query keys that start with `TASKS` or `NOTIFICATIONS` |
| All tasks the member works with; the projects a task can have | `hooks/tasks/`: `useAllTasks`, `useTaskProjects` |
| Choose one team member | `components/team/TeamMemberSelect` |
| A date of the CRM, in India time | `formatIstDate`, `formatIstDateTime` in `utils/crm/leadListFormatUtils` |
| The chosen Growth account | `useGrowthSelectedOrganicAccount` (Instagram, Facebook), `useGrowthSelectedAdAccount` |
| The Growth accounts of one client | `hooks/growth/shared/useGrowthAccountsByClientId` |
| After any change of a Growth account | `utils/growth/refreshGrowth` |
| Campaign, ad set and ad numbers | `services/growth/adNumbersService`; `filterDaysByRange` |
| Instagram posts, followers and profiles | `services/growth/instagramService`; `toPostRow` and the totals in `utils/growth/content/instagramPostMetrics` |
| Growth learning tabs | `LearningPageLayout` with a `level`; `loadLearning`, and `refreshBenchmarks` after a change, in `utils/growth/learning/` |
| The client report as PDF | `utils/analytics-reports/client-report/loadReportSection` |
| Type several addresses or tags | `components/shared/TagInput` |
| "Update numbers", with its progress window and message | `hooks/growth/shared/useAccountRefetch` with `GrowthRefetchModal`. The window alone: `useSyncProgress` |
| Addresses of Growth pages, in both portals | `hooks/growth/shared/useGrowthPaths` |
| The period, comparison, chart and posts of social media | `utils/growth/social-media/` |
| What is wrong with a connected account | `getAccountProblem` in `utils/growth/accounts/accountRows` |
| Age, gender and placement numbers | `hooks/growth/campaigns/useAdBreakdown` |

On the server, in `server/lib/`:

| Need | Use |
|------|-----|
| An `:id` in the address | `router.param("id", checkId)`: a bad id is a 404. `isId` checks one value, `isIdList` a list |
| A failed query | `.throwOnError()`. `handleErrors` logs it and answers through `toDatabaseAnswer`. Catch it only for a text of your own |
| Trim text, save empty text as null | `cleanText`, `cleanEmail` |
| Link a login after saving an email | `linkLogin` |
| Refuse an email that the other portal uses | `findEmailProblem` |
| Email a client a sign-in link | `sendInvite` |
| Who is signed in | from `signedInUser`: `getTeamMemberId(res.locals)`, null when they are not in the team, `getTeamMember` with the role too, `getClientId` for a client, and `isDeliveryTeam` for the team except sales |
| Check a date, or an exact time | `isDate` (`isCalendarDate` also refuses 31 February) and `isExactTime` from `dates` |
| Read more than 1,000 rows | `getAllRows` |
| The team of a project | `projectTeam`: `withTeamMemberIds`, `isOwnProject`, `saveProjectTeam`, `endProjectTeam` |
| Read, check or save tasks | `taskRow` (`selectTasks`, `toTask`), `taskColumns`, `saveTask` |
| Read the stored days of campaigns, ad sets or ads, as numbers | `getDays` from `growthDays` |
| The columns and answers of a campaign's or ad set's benchmarks | `learningLevels`; `benchmarkRow` checks and fills a new one, `bestWindows` reads and writes its periods |
| Make a benchmark the active one | `makeBenchmarkActive` |
| Read Instagram posts, followers and profiles | `instagramPosts` |
| The benchmarks of a campaign, ad set or ad | `getSavedLearning` from `savedLearning` |
| The previous and next campaign, ad set or ad | `getSpendNeighbors` from `spendNeighbors` |
| Answer a long job in parts, and stop it when the browser goes away | `sendSteps` |
| Call Meta or Google Ads | `getFromMeta` and `getAllFromMeta` (follows all pages) from `callMeta`, `searchGoogle` from `callGoogle`, in `server/growth/`. Never `fetch` yourself: these keep the key out of answers and logs |
| Send an email | `sendEmail`. Put text that someone typed through `escapeHtml`, from the same file |
| An error of Meta, Google, Gemini or the email service, and their keys | `providerError` with a text for people, and `getKey` |
| A day as people read it, or the exact moment of a day and time in India | `formatDay` from `dates`, `toExactTime` from `indiaTime` |
| Tell open screens that tasks, or only notifications, changed | `io.emit("tasks-changed")`, `io.emit("notifications-changed")` from `socket` |
| Test an endpoint without the database, Meta, Google, Gemini or Resend | `fakeSupabase`, `fakeProviders` and `fakeEmail` in `server/test/` |

## Growth data

Connect and **Refetch** make our server load the data and store it; dashboards read the stored rows. Windows: posts and ads 90 days, Instagram followers 30 days (Meta's limit). `last_synced_at` changes only after a full sync.

Google ad groups and ads are stored as ad sets and ads, so both platforms share the screens. Google has no reach or frequency; age, gender and placement are Meta only.

### Growth accounts and ad numbers

Every address with numbers needs `?ad_account_id=`. What the user may not see is a 404.

| Address | Does |
|---------|------|
| `GET /growth/organic-accounts`, `GET /growth/ad-accounts` | the accounts the user may see; `?client_id=` gives those of one client |
| `PUT` and `DELETE` on `/growth/organic-accounts/:id` and `/growth/ad-accounts/:id` | change or remove an account |
| `GET /growth/campaigns?from=&to=` | the days of all campaigns in a period, both ends included. No period: every day |
| `GET /growth/campaigns/:id`, `/growth/adsets/:id`, `/growth/ads/:id` | everything on one page: the item, all its days, what is inside it, and the previous and next one |

- A field has the name of its database column on the server and in the client. `growthDays` is the only place that turns text into numbers. An unknown Google share stays null, which is not 0: it is left out of an average and shows "—".
- The campaign list asks again for another period. The three detail pages load every day once and filter in the browser, so another period shows at once.
- Previous and next follow the total spend of all stored days; equal spend goes by id. A campaign opens when it, or one of its ad sets, has a day. An ad set or ad needs its own row.
- An edit only changes our own record: it calls neither Meta nor Google.
- The chosen account is in the address: `?account=` or `?adAccount=`. An unknown one falls back to the first.
- All query keys start with `growth`, so `refreshGrowth` updates every list, choice and link after an account changes.

### Instagram, learning and reports

| Address | Does |
|---------|------|
| `GET /growth/instagram-profiles` | the profiles of the Instagram accounts the user may see |
| `GET /growth/instagram-posts?profile_id=&from=&to=`, and `/growth/instagram-followers` | the posts, or the followers gained per day, both ends included. No period: everything |
| `GET /growth/instagram-posts/:postId` | one post, its profile, and the id of the previous (newer) and next (older) post |
| `GET /growth/campaigns/:id/learning`, and the same for ad sets and ads | everything on a learning tab: name, status, goal, all days, and the active and the waiting benchmark |
| `GET /growth/active-benchmarks`, `GET /growth/benchmarks?level=&item_id=` | the active ones, for the campaign list, and the history of one campaign or ad set |
| `POST /growth/benchmarks` | save a new benchmark. The answer says whether it is active or waits for approval |
| `PUT /growth/benchmarks/:id/status` | approve or reject a waiting one |
| `PUT /growth/benchmarks/:id/new-best-dismissal` | hide "New best" for 14 days |

- A `GET` never writes. The page works out the main numbers of a campaign or ad set from its goal; they are not stored.
- A new benchmark is always saved as waiting. For an admin or manager the server then retires the old one and activates the new one, the same way as "Approve". If a step fails, the message says which benchmark is active now.
- The server takes the platform, currency and campaign of a benchmark from the database, and the role from the login.
- An ad has no benchmark of its own: it uses the goal of its ad set and a default from its own history.
- The overview, content and report pages of Facebook show live numbers from Meta ([below](#meta-and-google)); none of it is stored.
- A report is built in the browser from the numbers in its preview. While an account fails to load there is no PDF.

### Meta and Google

Everything that calls Meta or Google is in `server/growth/`: plain functions, one file per job.

| Address | Does |
|---------|------|
| `POST /growth/organic-accounts`, `POST /growth/ad-accounts` | connect an account, then load its numbers. A Facebook Page has nothing to load |
| `POST /growth/organic-accounts/:id/sync`, `POST /growth/ad-accounts/:id/sync` | "Update numbers" |
| `GET /growth/campaigns/:id/breakdown?ad_account_id=&breakdowns=&from=&to=`, and the same for ad sets and ads | the numbers by `age`, `gender`, `age,gender` or `placement`. Meta only, not stored |
| `GET /growth/organic-accounts/:id/facebook-numbers?from=&to=` | posts, days and totals of a Facebook Page. Not stored |

- **The answer of the first two** comes in parts: one line of JSON per step (`completed`, `total`, `label`), then a last line with `result` or `error`. What is wrong before the first step is a normal 400, 403, 404 or 409. An answer without a last line is an error in the browser. An empty line every 15 seconds keeps a quiet connection open.
- **Cancel**, a closed tab and a lost connection stop the calls to Meta and Google. Everything is loaded before anything is saved, so a failed or cancelled load keeps the old numbers. A save that has started is finished.
- **Saving** writes the new rows over the old ones first and then deletes what is left over, so a refused write loses nothing.
- An account that is being loaded cannot be loaded a second time; the second person gets a message. This is kept in memory, so it needs one server instance.
- A login lasts an hour and one load takes minutes. `freshToken()` renews a login with less than 15 minutes left, so it stays valid until the save.
- "Today" is the day in India, also on a server in another time zone. A Facebook Page shows the part of the chosen period that lies in the last 90 days, without today.
- When Meta refuses one Instagram number, it counts as 0. An expired key, a limit or a cancel stops the load.

## Emails

The server sends two emails, with Nodemailer through Resend (`lib/sendEmail.js`). Login emails come from Supabase.

| Email | Sent by | To |
|-------|---------|-----|
| Meeting invite with a calendar file | `POST /leads/:id/meetings`, after saving | the attendees, at their address in `dc_team_members`, one email each |
| Growth report | `POST /growth/report-emails`, a form with `to` (once for each address), `from_date`, `to_date`, `account_count` and the file `pdf` | 1 to 10 addresses that the user types. They see each other |

- **A failed invite never undoes the meeting.** The answer has `invites_sent`, `invites_failed` and `invite_error`, and the form says what happened. An attendee without an address is skipped.
- **The calendar file** (`lib/calendarFile.js`) has the meeting's own times, written in UTC. It is a `PUBLISH` file: "here is an event, add it". A `REQUEST` needs an organizer, and the answers would go to our sender address, which nobody reads.
- **The report** is made in the browser. It is sent as a form with a file, not as JSON, so the 1 MB limit of every other address stays, and the file is read only after the login check. The PDF can be up to 5 MB; a real one is far below 1 MB. The server gives it its name.
- Port 2465, because Render blocks 465 and 587 on free servers. A connection that does not answer is given up after 10 to 20 seconds.
- Resend's free plan stops at 100 emails a day and 3,000 a month, together with the login emails when both use one account. Each address counts.

## Pulse

The assistant behind Ask Pulse in the title row of Social media, Ads, Results, Client report and Connected accounts: `PagesWithPulse` and `ClientResultsOutlet` give `AskPulseButton` its `PulseContext`. Ctrl or Cmd + J opens it too. Everything it does is in `server/assistant/`; the browser only shows the chat.

| Address | Does |
|---------|------|
| `POST /assistant/questions` | one question: `{ question, history, page }`. `page` says what is open: the address and the ids of the account, campaign, ad set, ad or post |

- **One question, step by step:** `readQuestion` checks what was sent, `buildInstructions` writes what Pulse is told, `askGemini` asks Gemini, and `tools` runs what Gemini wants to look up. `answerQuestion` repeats the last two until there is an answer, 8 times at most.
- **The answer** comes in parts, like [Refetch](#meta-and-google): `{ text }` for each piece of text, `{ contents }` for each finished step with data, and a last line with `result` or `error`. Because the steps arrive on the way, an answer that fails halfway still leaves a chat that can go on.
- **Tools** only read, with the same queries as the pages and as the signed-in user. A tool that fails is an answer to Gemini, not an error on the screen. A new tool needs its text in `paidToolTexts` or `organicToolTexts`, and its function in `tools`.
- The server decides which portal the links in an answer open. Their addresses are in `assistantController`.
- **The chats** live in the browser, one for each account, campaign, ad set, ad or post: in the query cache, so an answer reaches its own chat after the user went to another page, and in `sessionStorage`, so they survive a reload. They are removed when someone signs out or another person signs in. They are saved with the id of their owner, so another person never gets to see them. The database holds none.
- "Start a new chat", a closed tab and a lost connection stop Gemini. Closing the panel or going to another page does not: a toast says when the answer is there.
- The history has 30 entries at most. The client leaves out the oldest questions; the server refuses a longer one.
- The model is free and fixed in `askGemini`. When its daily quota is used up, Pulse says so.

## Database

Postgres on Supabase, project `zobqjcjljathvastszep`. Plain, flat tables; tasks and the CRM also use RPCs and triggers. Every table has row level security: a new table needs its own policies.

Every table and function name starts with `dc_`; only `submit_website_lead` does not, because the website calls it. The diagram leaves the `dc_` out. A linked table keeps its short name in an answer: `clients:dc_clients ( client_name )`. Tables without `dc_` are from before December 2026: nothing reads them, and they will be [deleted](./DEPLOY.md#the-old-tables).

```
auth.users → profiles → team_members (team portal) or clients (client portal)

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

| Table | Know this |
|-------|-----------|
| `dc_*_project_team_members`, `dc_production_plan_team_members` | A seat is active while `ended_at` is null. Every admin gets a seat on save |
| `dc_tasks`, `dc_task_assignees` | The first assignee is the oldest row. Subtasks are rows with `parent_id`, so lists filter `parent_id is null`. `due_at` is the only due date; `eta_*` in the app are IST labels from it |
| `dc_task_comments` | Author is a teammate or a client. `deleted_at` is a soft delete |
| `dc_task_activity`, `dc_lead_stage_history`, `dc_audit_log` | Written by triggers; the app reads |
| `dc_notifications` | Written by triggers and the morning job; the app reads, and changes only `read_at` |
| `dc_leads` | `source_detail` is the website form. The website writes only through the RPC `submit_website_lead` (checks fields, honeypot, rate limits) |
| `dc_crm_picklists` | Stable `key`, so renaming a label keeps reports right |
| `dc_shoot_bookings` | An exclusion constraint stops overlaps and reserves 30 minutes for travel |
| `dc_clients` | A client with projects, plans or shoot bookings can't be deleted |
| `dc_growth_benchmarks` | `level` says campaign or ad set, `item_id` is its id at Meta or Google |
| `dc_growth_organic_posts`, `dc_growth_organic_daily_followers` | `account_id` is the Instagram **profile** id |

## Decisions

| Decision | Why |
|----------|-----|
| An Express server between the browser and Supabase (owner, 2026-12-22) | One place for keys, rules and errors, no edge functions, and the same patterns as DayFlow |
| The server queries Supabase as the signed-in user, not with plain SQL like DayFlow | The access rules, triggers and task and CRM functions all read the user from the login (`auth.uid()`). A direct database connection would skip them, and every rule would have to be written again |
| Keys only in the server's environment | The browser never gets one, a key change needs no new build of the client, and the public repo holds no values |
| One agency token set for Growth | One Meta system user and one Google manager account reach every client, so there is one token to renew |
| Login session in `localStorage` (owner, 2026-12-17) | A static site has no server of its own to set `HttpOnly` cookies; the browser sends the token with each request |
| The database enforces roles; the UI only hides | Anyone can call the API directly |
| Plain SQL and flat tables, except tasks and the CRM | Easier to read; those two need RPCs and triggers for their workflow |
| Task keys are `DC-<n>` for every client | A per-client prefix breaks when a task moves |
| Subtasks one level deep; clients are never assignees | Not recorded |
| A CRM stage change asks only "Move to X?" | Not recorded. A reason or value is still asked when required |
| No reminders or digests by email since 2026-12-08 | Removed, because they run without a signed-in user. Old code: `git log --diff-filter=D -- scripts/php scripts/migrations` |

## Gotchas

- `client/bunfig.toml` sets `env = false`: only Vite reads `client/.env`. On the live site the values come from Vercel.
- `server/bunfig.toml` also sets `env = false`, so lint and tests need no `.env`. `bun run dev` names the file itself (`--env-file=.env`); `bun run start` reads only the values that the host sets.
- `/health` sends no CORS headers: it is for Render and UptimeRobot, not for the browser.
- Supabase CLI 3 targets a local database by default; the `db:*` scripts pass `--remote`, and `--workdir ..` because `supabase/` is in the project root.
- Meta Page Insights reject the system user token (`#190`), so `server/growth/facebookPage.js` first asks for a token of the Page and uses that one.
- Lazy route imports need a literal path.
- Recharts children must be direct children of the chart.
- `cn` lets a later class win, so pass overrides last.
- Post times must come from `constants/posts/postSchedule.js`, in tests too.
