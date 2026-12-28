# Product

Service management for digital marketing agencies. Every agency has its own [organisation](#organisations) in the same app; **Digi Carotene** is the first one and gives the product its name. The team of an agency plans and publishes social content, runs projects, shoots and sales, and reports on organic and ads performance. Each client has a portal for their own brand.

Roles and access: [SECURITY.md](./SECURITY.md). Manager specs: [product/specs/](./product/specs/).

## Users

| User | Lands on |
|------|----------|
| Team member | `/team-portal` |
| Client | `/client-portal` |
| Signed up, without a portal | `/user-portal`: create an organisation, or wait until an agency adds the email |
| Guest with a link | view-only shared project or plan |
| Visitor | public site and sign in |

Planned: a desktop app for macOS and Windows with the same portals ([steps](./DEPLOY.md#desktop-app)).

## Organisations

- **Creating one:** "New agency? Create your organisation" on the sign-in page. After the account comes one form (`/create-organisation`) with the name of the organisation and of the person, who becomes its admin. Everyone with a confirmed email may do it, without approval.
- **What it starts with:** six roles, the CRM settings and the choices in the lead form. Admins change them in Settings. All else is empty.
- **What is its own:** team, clients, roles, settings, keys, all data and live updates. Nobody sees anything of another organisation.
- **One email belongs to one organisation,** as a team member or as a client. Someone who works with two agencies uses two emails.
- **Settings → Organisation** (admins): name, email, phone, WhatsApp, address and working hours, which clients see in their portal, and the keys for [Meta and Google Ads](./CONNECTED_ACCOUNTS.md#the-keys).
- **The name on the screen:** "Digi Carotene" with its logo on the website, the sign-in page and at the top of both portals, for every organisation. The small line under it in the sidebar is the name of the organisation; at Digi Carotene itself it says "Team portal" or "Client portal". The browser tab, shared pages, the client report, emails and the contact card for clients have the name of the organisation. Where its logo stands, on shared pages and in the report, the first letter of its name replaces a missing one.
- **Pausing:** only the owner of the app can pause an organisation. Its team and clients then see "Your organisation is paused", and its share links stop. No data is lost.
- Made for agencies in India: India time, rupees and Indian phone numbers.

## Team portal

| Area | Path under `/team-portal` | What |
|------|------|------|
| Dashboard | `dashboard` | one page: four numbers, posts on time, today by time, what needs attention with a switch by kind of work, own to-dos, projects behind, next shoots. The numbers are the first four that the role may see of: team, clients, new leads, late follow-ups, own tasks, due today, to review, shoots. The period sets what is new; everything else is counted as it is now |
| Tasks | `tasks`, `tasks/all`, `tasks/to-dos` | below; own to-dos, with quick add for today |
| Posts | `posts` | a calendar by month, week or day, or a list; tabs for late posts and changes to make; status or delete for several at once |
| Production plans | `plans` | plans by shoot date, with progress and who they wait for; only those to approve or with rejected contents |
| Shoots | `shoots` | every client booking: upcoming, to complete, completed, cancelled |
| Clients | `clients` | brands: owner, retainer, renewal, portal access, what comes next, projects and plans |
| Projects | `projects`, `projects/development`, `projects/other` | social media, development, other; optional start and due date |
| Promised posts | `projects/commitments` | promised posts per month, what is done, who is behind |
| Follow-ups, Leads, Meetings | `follow-ups`, `leads`, `leads/board`, `meetings` | the sales CRM, below |
| Social media | `social-media`, `social-media/posts` | numbers of Instagram and Facebook, assistant (Pulse) |
| Ads | `ads` | campaigns, ad sets, ads, learning benchmarks, Pulse |
| Analytics & Reports | `analytics-reports/posts`, `/clients`, `/team`, `/sales`, `/client-report` | agency activity; posts per client for a date range; sales numbers; PDF report for a client |
| Team | `team` | roster by role; a member's current work and project history |
| Settings | `settings/general`, `/organisation`, `/roles`, `/crm`, `/connected-accounts`, `/audit-log` | light or dark and the sidebar, the organisation and its keys, the roles of the team, CRM, social media and ad accounts, changes in the CRM |
| Notifications | `notifications` | posts for a past day to approve, then mentions, tasks, plans, shoots and leads |
| Account | `account` | role, current work, sign-in, password |

Everywhere: one search (Ctrl or Cmd + K), "New" for what the person may add, and notifications. Everyone sees only the areas and buttons that their role allows.

**Roles:** admins make them, with a name and what the role may do on each screen: everything, only their own work, or nothing. Every team member has one role.

## Client portal

Under `/client-portal`: Home (`home`), Posts (`posts`, read-only), Plans (`plans`, approve each content or ask for a change), Shoots (`shoots`, book and cancel), Projects (`projects`), Tasks (`tasks`), Results (`results`, own accounts), Account (`account`, the brand and the contact at the agency).

Home shows what needs the client, what comes next and four numbers. Tasks show which ones wait for the client.

## Public pages

- Home and About are the website of Digi Carotene. They say what it does, for whom, and how to get in touch. The contact form sends nothing itself: it opens the visitor's email app or WhatsApp with the message filled in.
- Guests of a share link can only read. The page shows which organisation shares it.

## Projects and posts

- One SM project is one social engagement; another set of social accounts means another project. Dev and Other are separate engagements.
- Marking a project inactive (or a dev project completed) ends active seats. Reopening does not restore them.
- Post statuses: Editing, Sent for approval, Changes suggested, Approved, Scheduled, Posted.
- A post for a past day waits for approval, unless the role may add those itself.

## Tasks

- A task belongs to one SM, Dev or Other project. Its key counts in its organisation: `DC-142` at Digi Carotene, `TASK-142` everywhere else. A key in a comment is a link. Statuses: To do, In progress, In review, Waiting on client, Blocked, Done, Cancelled. Priority low, medium, high. Due date and time required.
- Assignees (required) are team members. Followers see the task and its comments. A person cannot be both.
- **All tasks**: List or Board, filters, grouping, columns, saved views, bulk edit (undo for 10 s, except status). The Board shows a column for every status and has no Status filter. In the List, drag a row onto a group: Status runs the lifecycle action, Priority sets it, Due date (Today, Tomorrow, Next week, Later) reschedules, and an overdue task needs a reason.
- Both task pages start with all dates, late tasks first. The dates are in Filter and go by due date; tasks with no due date always show. When the dates hide late tasks, the page says how many.
- Buttons above the list show what waits: My tasks has Open, To review, Late and Late, following; All tasks has Open, Late, In review and Waiting on client. On the Board, Open is called All, and All tasks has only All and Late.
- **My tasks**: the same List and Board as All tasks, limited to one person's tasks and subtasks plus tasks waiting on their review. Who may view all tasks can look at the list of a teammate.
- **Create**: quick add from a phrase, full form, duplicate with subtasks.
- **Detail** (sheet `?task=DC-142` or its own page): who does it until when, how far it is and the next step for the person looking, subtasks, a private checklist (each item is seen only by whoever added it, who can drag them into order), blockers, comments with mentions and one level of replies, activity.
- Status changes only through action buttons. Completing with open blockers or subtasks is refused; who may edit all tasks can do it anyway.
- Comments and task changes update live; rows show unread counts.
- Clients see a task, its subtasks and comments only when "Visible to client" is on (off for new tasks).
- Shortcuts: `?` in the app.

## Sales CRM

Spec: [Sales CRM developer spec](./product/specs/Digi%20Carotene%20Sales%20CRM%20-%20Developer%20Spec%20v1.pdf) (R1a and R1b built; R2 out of scope).

| Screen | What |
|--------|------|
| Follow-ups | To do, Last contact, and Tasks, calls, meetings; for me, everyone or one person |
| Leads | number cards that filter, search, filters, saved views, columns, bulk actions, import, export, deleted leads, add |
| Board | drag by stage; open and weighted value |
| Meetings | upcoming, result missing, done. Attendees get an email with a calendar file. A planned meeting can be changed; when done, it keeps its result |
| Overview | funnel, lost reasons, sources, reps, activity |
| Settings | stages and win %, picklists, assignment rules, fallback owner, follow-up defaults, alerts, import |
| Lead page | contacts, next step with "Log call", timeline with notes, deal, details; merge, history and delete under "More" |

- 11 fixed stage keys (Meeting is one). They can be renamed, dragged into another order and hidden on the Leads board, each with a win %.
- Fallback owner: the one in settings, else the oldest admin.
- A deal is a monthly retainer or a one-time project; totals keep them apart. Only a retainer prefills the client retainer on convert.
- Assignment rules are checked from top to bottom, and the first that fits decides. Rules and picklist values are dragged into order.
- Picklist values are switched off, never deleted. Deleted leads can be restored.
- Follow-up quick picks default to 11 AM (10 AM–7 PM IST). Each follow-up can carry an optional note, shown on Follow-ups, in Up next and on the timeline.
- Setup: give the sales people a role that may view leads, then set the fallback owner, stages and picklists.
- Not built: inbox, booking pages, intake forms or API, qualification scorecard, starred leads.

## Social media and Ads

- Numbers for Instagram, Facebook Pages, Meta Ads and Google Ads. **Update numbers** loads the last 90 days of an account again. Cancelling keeps the old numbers.
- **Social media:** the overview compares the period with the same number of days before it, and shows one chart and the best posts. Posts shows which format works best, and every post with its numbers.
- **Ads:** four numbers, the active campaigns that are far behind (Need attention), one chart and the campaigns. A campaign, an ad set and an ad have the same page with Overview and Learning.
- **One post, one ad:** first in words if it did well, then the numbers. A post is compared with the middle of the other stored posts of its account (from 3 days after posting and with at least 3 others), an ad with its benchmark over the last 7 days.
- **Connected accounts** lists all accounts by client. Need attention: no numbers, no client, or numbers older than 7 days.
- **Learning** (campaign, ad set, ad): KPI cards and a chart against a benchmark. Benchmarks belong to one campaign or ad set. Modes: Auto (from its history), Manual, Client target. An ad shows only the default.
- Learning says in words how the key metric does against its benchmark. On track: up to 10% worse. A bit behind: up to 25%. Then Far behind. Frequency uses an ideal range.
- A new benchmark waits for approval, unless the role may decide on benchmarks.
- **Pulse** answers questions from the stored data with the user's own access. It cannot change anything. An answer can be stopped and asked again.
- **Client report:** one PDF with the social media and ad accounts of a client, for at most 93 days, to download or to email to up to 10 addresses, with the name, logo and email of the organisation. The page shows first what is in it, and why something is missing.

## Production plans and shoots

- Item: shoot date, context, content pillar, script, reference link, approvals by Manager/Admin, Client and Shoot incharge.
- "Shoot completed" unlocks after all three approvals. It asks for the day and time of the post, and puts the content in the calendar of Posts there, in the status Editing.
- Clients book slots: 08:00–22:00 in 30-minute steps, at least 30 minutes, up to 60 days ahead. Others' times are hidden; 30 minutes are reserved after each booking for travel.
- The team can change a booking (the time only while it is upcoming), and complete, cancel or delete it.

## Share links and notifications

- An admin or the manager of the project or plan copies a view-only link.
- Notifications: one for each event, only to the people involved, live. Clients get none. Which ones, and who gets them: [ARCHITECTURE](./ARCHITECTURE.md#notifications).
- Email alerts for the most important ones: tasks, reviews, mentions, new leads and approvals ([which ones](./ARCHITECTURE.md#emails)).

## Out of scope (V1)

Facebook login, scheduled emails, share-token rotation, Sales CRM R2. For organisations: payments, a page for the owner of the app, switching between organisations, own domains or colours, uploading a logo, deleting an organisation in the app, invites for team members, other countries.
