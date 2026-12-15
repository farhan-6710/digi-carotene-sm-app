# Product (PRD)

Service-management app for **Digi Carotene**, a digital marketing agency. The team plans and publishes social content for client brands, runs projects, shoots and sales, and reports on organic and ads performance. Each client signs in to a portal for their own brand.

Who can do what (roles, RBAC, RLS): [SECURITY.md](../engineering/SECURITY.md). Sales CRM detail: [sales-crm.md](./sales-crm.md). Growth setup: [growth-integrations.md](../engineering/growth-integrations.md).

## Users

| User | Lands on | Purpose |
|------|----------|---------|
| Team member | `/team-portal` | Day-to-day agency work |
| Client | `/client-portal` | Sees their projects, posts, plans, bookings, Growth |
| Pending user | `/user-portal` | Signed up, waiting to be linked to a team member or client |
| Guest | `/share/project/:token`, `/share/plan/:token` | View-only shared project or plan, no login |
| Visitor | `/`, `/about`, `/auth` | Public site, sign in / sign up |

## Team portal

| Area | Path | What |
|------|------|------|
| Dashboard | `/team-portal/dashboard` | Active-client stats, publishing chart, top clients, My To-dos, today's posts, missed posts, Needs Attention |
| Team | `/team-portal/team-management` | Roster; member detail shows active projects and production plans (assign / end) |
| Clients | `/team-portal/clients-management` | Brands with `is_active`; detail lists projects and plans |
| Projects | `/team-portal/projects-management` (SM) · `/dev-projects-management` · `/other-projects-management` | Sidebar dropdown. All have optional start and ETA dates. |
| Postings calendar | `/team-portal/posts-management` | Month grid; client/project filters in the URL; the day page reuses them |
| Tasks | `/team-portal/tasks` | My Tasks (default): Overdue, Today, Upcoming, Later, No date, Waiting on others, Review requests; admins can view as a teammate. All tasks: tabs All · Raised by me · Raised for me, filters; detail with chat and subtasks |
| Production planner | `/team-portal/production-planner` | Plans per client (`?client=`); content items with approvals and shoot completion |
| Shoot bookings | `/team-portal/shoot-bookings` | Every client booking (under Projects Management) |
| Sales CRM | `/team-portal/crm` → Today | Today, Leads (incl. Deleted), Board, Meetings, Overview, Settings ([sales-crm.md](./sales-crm.md)) |
| Notifications | `/team-portal/notifications` | Inbox + backdated-post approval queue |
| Analytics | `/team-portal/analytics` | Agency activity |
| Growth | `/team-portal/growth-and-analytics` | Meta organic, Meta/Google ads, learning benchmarks, Manage Accounts, custom reports, assistant |
| Reports | `/team-portal/reports` | Posts per client for a date range: posted, scheduled, in progress |
| Account / Settings | `/team-portal/account`, `/settings` | Password, theme, preferences |

## Client portal

| Area | Path | What |
|------|------|------|
| Dashboard | `/client-portal/dashboard` | Post stats (incl. awaiting approval), project/plan counts, upcoming shoots and posts, socials |
| Projects | `/client-portal/projects` | SM, Dev and Other projects; view-only detail with project tasks |
| Tasks | `/client-portal/tasks-management` | All tasks on their projects; detail, chat, subtasks |
| Posts | `/client-portal/posts` | Read-only list with search and status filter |
| Production planner | `/client-portal/production-planner` | Their plans; **Client approval** per content item |
| Shoot bookings | `/client-portal/shoot-bookings` | Book a slot; cancel own upcoming shoots |
| Growth | `/client-portal/growth-and-analytics` | Same charts as team, scoped to their linked accounts |
| Account | `/client-portal/account` | Brand details, password |

## Feature rules

### Projects

- A **client** is a company. An **SM project** is one social engagement (profile URLs + manager). Same brand with other social accounts → another SM project. **Dev** and **Other** projects are separate engagements.
- Saving a project as inactive (or a dev project as `inactive` / `completed`) ends all active team seats. Reopening does not restore them.

### Posts

- Statuses: Editing · Sent for approval · Changes suggested · Approved · Scheduled · Posted.
- Platforms live on the post; profile URLs on the project; live URLs in `post_links` after publish.
- An SM executive creating a post whose time is already past sends it to approval (`post_approval_requests`) until the project manager or an admin approves. Managers and admins insert backdated posts directly.

### Tasks

A rebuild is planned: [task-management.md](./task-management.md). This section describes the app until each phase ships.

- Each task belongs to exactly one SM, Dev or Other project. Status `todo`, `in_progress`, `in_review`, `waiting_on_client`, `blocked`, `done`, `cancelled`. Priority `low | medium | high`. Required ETA (date + time).
- **Assign to** (required): one or more project teammates. **Followers** (optional): teammates who can see the task and its chat; an assignee cannot also be a follower.
- On create, notify the teammate assignees, followers, project manager and admins (not the raiser).
- Comments per task: `@` mentions (raiser, assignees, followers, PM, client, admins); `/` mentions subtasks; one level of replies, edit own (shows "edited"), delete (own; admins and managers any); `DC-142` renders as a status chip. Live updates (Supabase Realtime): comments and task changes show on other screens within 2 s; rows show a count of comments you have not read, and the drawer scrolls to the first unread.
- Who can do what (enforced in the database): admins and managers, everything. Project manager: everything on their projects. Project teammates see and create tasks on their projects. Raisers and assignees edit; a raiser deletes only while To do. Others see only tasks they are assigned to, review or follow.
- Status changes only through action buttons (Start, Send for review, Approve, Request changes, Complete, Waiting on client, Block, Resume, Reopen, Cancel), each limited to the right role.
- A task opens in a side drawer from any list (`?task=DC-142`; Esc closes, J / K move), with comments and activity.
- Clients see a task, its subtasks and chat only when "Visible to client" is on; new tasks start hidden.
- Drawer and task page: rename and change priority in place (with Undo), copy link, duplicate, delete, quick-add subtasks.
- **Bulk edit** (All tasks, List): tick rows, then Status (only actions valid for every selected task), Priority, Assignee, Reviewer, Due, Project; failures are listed per task, and all but Status can be undone for 10 s. Delete stays admin-only.

#### Task keyboard shortcuts

Ignored while typing or with a dialog open. Source of truth: `constants/taskShortcuts.ts`; `?` shows them in the app.

| Keys | Does | Where |
|------|------|-------|
| Q or C | Quick add a task | Anywhere |
| Ctrl/Cmd+K | Search tasks | Anywhere |
| ? | Show the shortcuts | Anywhere |
| J / K | Next / previous task | Task drawer |
| Esc | Close drawer, dialog or search | Anywhere |

- Subtasks (child tasks) sit under chat on task detail; any teammate who can open the task can add one. Subtasks use the same action buttons. Clients can view subtasks, not change them.

### Production plans

- Content item: shoot date, context, content pillar, script, reference link, three approvals (Manager/Admin, Client, Shoot incharge).
- **Shoot completed** unlocks only after all three approvals are `approved`; confirming asks for optional notes.

### Shoot bookings

- Client picks a date, start and end (30-minute steps, 08:00–22:00, min 30 minutes, up to 60 days ahead). Rules in `shoot-bookings/constants/shootBookings.ts`.
- Booked times of any client are hidden. Each booking reserves 30 minutes after it for travel (also enforced in the DB, migration 099).
- Admin and manager can edit, complete or cancel upcoming bookings.

### Notifications

- Types: `approval`, `post_digest`, `task`, `task_digest` (digests no longer created: [php-features.md](../engineering/php-features.md)), plus CRM types. Dismiss or review marks them read.

### Share links

- Admin or the project/plan manager copies a link; the app stores one UUID in `share_token` (never rotated in V1). Anyone with the URL sees a view-only page; refresh for updates. Client approval is done in the client portal, not on the share page.

## Out of scope (V1)

Facebook login (button is a placeholder), realtime updates, share-token rotation, Sales CRM R2.
