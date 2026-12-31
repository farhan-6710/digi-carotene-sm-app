# Product

Service management for digital marketing agencies. The team plans and publishes content, runs projects, shoots and sales, and reports on results. Each client has a portal for their own brand. **Digi Carotene** is the first agency and gives the product its name.

Roles and access: [SECURITY](./SECURITY.md). Manager specs: [product/specs/](./product/specs/).

## Users

| User | Lands on |
|------|----------|
| Team member | `/team-portal` |
| Client | `/client-portal` |
| Signed up, without a portal | `/user-portal`: create an organisation, or wait until an agency adds the email |
| Guest with a link | a view-only project or plan, or the intake form of an organisation |
| Visitor | the website and sign-in |

## Organisations

- Everyone with a confirmed email may create one, without approval, and becomes its admin.
- It starts with six roles, CRM settings and the choices of the lead form. All else is empty.
- One email belongs to one organisation, as a team member or a client.
- Settings → Organisation (admins): name, contact details that clients see, the logo, and the [Meta and Google Ads keys](./CONNECT_META_AND_GOOGLE.md).
- **"Digi Carotene"** with its logo stands on the website, the sign-in page and at the top of both portals, for everyone. **The organisation's name** stands in the small line under it, the browser tab, shared pages, the client report and emails.
- An admin can delete the organisation in Settings → Organisation, by typing its name. Everything in it is gone for ever, with its files and logo. Its people keep their login and can create or join another one. The organisation of the owner of the app can't be deleted.
- Only the owner of the app sees the list of all organisations, and can pause or open the others there. People of a paused one see "Your organisation is paused", and nothing is lost.
- Made for India: India time, rupees, Indian phone numbers.

## Team portal

| Area | Path under `/team-portal` | What |
|------|------|------|
| Dashboard | `dashboard` | numbers, posts on time, today, what needs attention, own to-dos, projects behind, next shoots |
| Tasks | `tasks`, `tasks/all`, `tasks/to-dos` | own tasks, all tasks, private to-dos |
| Posts | `posts` | calendar by month, week or day, or a list; late posts, changes to make |
| Production plans | `plans` | plans by shoot date, and who they wait for |
| Shoots | `shoots` | bookings: upcoming, to complete, completed, cancelled |
| Clients | `clients` | owner, retainer, renewal, portal access, projects and plans |
| Projects | `projects`, `projects/development`, `projects/other` | social media, development, other |
| Promised posts | `projects/commitments` | promised per month, done, who is behind |
| Sales CRM | `follow-ups`, `leads`, `leads/board`, `meetings` | below |
| Social media | `social-media` | results of Instagram and Facebook |
| Ads | `ads` | results of Meta Ads and Google Ads |
| Analytics & Reports | `analytics-reports/posts`, `/clients`, `/team`, `/sales`, `/client-report` | agency activity, sales, PDF for a client |
| Team | `team` | people by role, their work |
| Settings | `settings/general`, `/organisation`, `/roles`, `/crm`, `/connected-accounts`, `/audit-log` | |
| Organisations | `organisations` | every agency, pause and open. Only for the owner of the app |
| Notifications, Account | `notifications`, `account` | |

Everywhere: one search (Ctrl or Cmd + K), "New", and notifications. Everyone sees only what their role allows.

## Client portal

Under `/client-portal`: `home`, `posts` (read-only), `plans` (approve or ask for a change), `shoots` (book and cancel), `projects`, `tasks`, `results`, `notifications`, `account`.

## Projects and posts

- One social media project is one engagement. Another set of social accounts means another project.
- Post statuses: Editing, Sent for approval, Changes suggested, Approved, Scheduled, Posted.
- A post for a past day waits for approval, unless the role may add those itself.
- A project is behind when fewer posts are done than the days that are over ask for. Extra posts of one type do not make up for another.

## Tasks

- A task belongs to one project. Statuses: To do, In progress, In review, Waiting on client, Blocked, Done, Cancelled. Priority low, medium, high.
- Assignee, due date and time are required. Assignees are team members. A person can't be assignee and follower.
- List or Board, with filters, grouping, columns, saved views and bulk edit (undo for 10 seconds, except status).
- Subtasks one level deep, private checklist, blockers, comments with mentions, activity.
- **Files** on a task or subtask: pictures, PDF, Office, text, CSV, ZIP and video, up to 10 MB each and 20 on a task. Pictures and PDFs open in the app. Who may comment may add files. Who added a file, or manages the task, may delete it.
- Status changes only through action buttons. Open blockers or subtasks stop the completion; who may edit all tasks can do it anyway.
- A new date for a late task needs a reason. A late task in review stands with the reviewer.
- Clients see a task, with its comments and files, only when "Visible to client" is on. It is off for new tasks.
- Shortcuts: `?` in the app.

## Production plans and shoots

- A content has a shoot date, context, content pillar, script and reference link.
- It needs three approvals: Manager/Admin, Client, Shoot incharge. Then "Shoot completed" asks for the posting day and puts it in the calendar as Editing.
- Clients book shoots from 08:00 to 22:00 in 30-minute steps, up to 60 days ahead. Taken times show without names, and 30 minutes stay free for travel.

## Sales CRM

Spec: [Sales CRM developer spec](./product/specs/Digi%20Carotene%20Sales%20CRM%20-%20Developer%20Spec%20v1.pdf). R1a and R1b are built.

- **Follow-ups:** what to do, last contact, tasks, calls and meetings.
- **Leads:** list and board, own stars, saved views, bulk actions, import, export, restore, merge.
- **Lead page:** contacts, next step, timeline, notes, deal.
- **Meetings:** attendees get an email with a calendar file. When done, only the result can change.
- **Intake form** (Settings → CRM, off at first): one public page for each organisation, `/form/<token>`, with name, phone, email, company and message. What is sent becomes a lead with the source "Website form", an owner by the assignment rules, and the message as a note. A new link makes the old one stop working.
- 11 fixed stages, which can be renamed, sorted, hidden and given a win %.
- New leads without a fitting assignment rule go to the fallback owner, else to the oldest admin.
- A deal is a monthly retainer or a one-time project. Totals keep them apart.
- **Setup:** give the sales people a role that may view leads, then set the fallback owner, stages and picklists.

## Social media and Ads

- Numbers of the last 90 days. When someone who may connect accounts opens one whose numbers are older than a day, they load again by themselves, once in a visit. "Update numbers" does it at any time, also for clients. An account that nobody opens keeps its old numbers.
- A period is compared with the same number of days before it.
- A post is compared with the middle of the other posts of its account, from 3 days after posting and with at least 3 others.
- **Learning** compares a campaign, ad set or ad with a benchmark: Auto (from its history), Manual or Client target. Up to 10% worse is on track, up to 25% a bit behind, then far behind.
- **Pulse** answers questions from the stored data and can't change anything.
- **Client report:** one PDF for at most 93 days, to download or email to up to 10 addresses.

## Share links and notifications

- An admin or the manager of a project or plan copies a view-only link.
- Notifications go only to the people involved, for the team live. The important ones also come by email ([list](./ARCHITECTURE.md#notifications-and-email-alerts)).
- Clients hear about contents to approve (also by email), changes of their shoots, and comments of the team on their tasks. Their list is new when they open the app or come back to it.

## Desktop app

The same app in its own window, for macOS and Windows. It starts with signing in; Google sign-in opens the browser. Built, but not [released](./DEPLOY.md#desktop-app) yet.

## Not built

- **CRM:** R2, inbox, booking pages, API, scorecard.
- **Organisations:** payments, switching, own domains or colours, other countries.
- **Other:** Facebook login, scheduled emails, new tokens for share links.
- Planned: chat ([TASKS](./TASKS.md)).
