# Tasks

Only what is left. Update after every change. History is in `git log`.

Last updated: 2026-12-23 IST.

## Next: the refactor

Client and Express server in plain JavaScript ([what changes](./ARCHITECTURE.md#the-refactor)). On the `dev` branch, with no database changes.

- [ ] Owner: a Render workspace for the server, separate from DayFlow's or paid, and an UptimeRobot monitor ([how](./DEPLOY.md#the-server)). Needed at step 8
- [ ] Signed-in check of step 3 with a real login: Google, password, reset and invite emails on another device, two tabs, sign out, the Account page, and Tasks, chat, attachments, Pulse and Growth after an hour
- [ ] Signed-in check of clients and team members, on test records: list, add, edit, delete and bulk delete; a login linked by email; the second question for a member who still has work; assigning and ending projects; client history and sales history; the client and member pickers in other areas; the client portal; a role other than admin
- [ ] Signed-in check of notifications and to-dos, on test records: the number on the bell, dismiss, approve and reject as an admin and as a project manager, a new task and a new approval request reaching another member; to-dos on the dashboard and in the Work panel: add, edit, complete, search, delete
- [ ] Signed-in check of projects, on test records, all three kinds: list, add, edit, close and reopen, delete and bulk delete; the team after an edit; a manager handing a project over; an SM executive changing the social links; assigning and ending from the team member page; the project page with its posts; the client portal; the project pickers in posts and tasks
- [ ] Signed-in check of posts and approvals, on test records: calendar, list, day and post page; add several days at once, edit, change the status on the dashboard, delete and bulk delete; a backdated post by an SM executive, then approve and reject it as an admin and as the project manager; reports, analytics and the client portal still showing posts
- [ ] Signed-in check of production plans and shoot bookings, on test records: list, add, edit, delete and bulk delete a plan; content: add, edit, duplicate, delete, each approval as the person who may give it, "Shoot completed", moving to posts; assigning and ending from the team member page; the post page of moved content; a client who approves content, books and cancels a shoot; an admin and a manager who edit, complete, cancel and delete one; two people who book the same time
- [ ] Signed-in check of share links, on test records: copy the link of a project and of a plan as an admin and as its manager, twice (the same link), and open both in a private window; a link that was sent out before; no button for anyone else
- [ ] Signed-in check of chat, on test records: project chat as an admin, a project manager, a team member and a client: write, mention, edit, delete, refresh; the chat window in both portals: three tabs, the number on the icon, opening a row, hiding a row; the chat of a task, with a reply and a file
- [ ] Signed-in check of the client portal, with a client login: the numbers on the dashboard and the account page, upcoming posts, projects of all three kinds, posts, plans; save an approval, book and cancel a shoot; tasks and Growth open; a client without any work; sign out and in as another client
- [ ] Signed-in check of the dashboard, Analytics and Reports, as an admin, a project manager, an SM executive and someone in sales: the numbers against the Posts, Clients and Projects pages; the status of a post of today; Needs Attention; the lead cards; every Analytics tab; a report of a month with several statuses, and its link in another tab
- [ ] Signed-in check of the CRM settings, Overview, the audit log and the lead counts, as an admin, a sales manager and a sales executive: save, rename, reorder and switch off on test values and put them back; a test rule; the alert switch; Overview for several periods and owners; the filters and pages of the audit log; the lead cards and the badge on Today
- [ ] Signed-in check of the lead list and board, on test records, as an admin, a sales manager and a sales executive: add, edit, duplicates; drag a card, to Lost and to Won too; every bulk action, delete and restore; merge; saved views and columns; import a small file in all three duplicate modes, export; then edit, move, merge and remove from the lead page
- [ ] Signed-in check of the lead page, Today and Meetings, on test records, as an admin, a sales manager and a sales executive: add a note, call, meeting and task; edit and delete a note of your own and of someone else; mark as done, reschedule, first contact; Today for everyone, one person and another day; convert a lead with a first project and an invite, and link one to a client that exists; the Activities tab of the Work panel; the sales history on the client page
- [ ] Signed-in check of the task lists, on test records, as an admin, a project manager and an SM executive: All tasks, My Tasks and a teammate's; every filter, saved views, search; quick add, add, edit, duplicate, delete; status from the buttons, the board and the list, with a reviewer, a reason, open subtasks and blockers; an overdue task to another day; every bulk action and "Undo"; the project page, the Work panel and Needs Attention; two people who edit the same task
- [ ] Signed-in check of the task page and the drawer, on test records, as an admin, a project manager, an SM executive and a client: open by key, by link and with J and K; title and priority with "Undo"; edit and delete; subtasks from the quick line and the dialog; checklist, also turning an item into a subtask; blockers; activity; a task key in a comment and in project chat; the client's list, task and subtask pages
- [ ] Signed-in check of task comments, files and live updates, on test records, as an admin, a project manager, an SM executive and a client: write, mention, reply, edit and delete a comment; the unread number in the list, and that it goes away; add several files to a task and to a comment, one over 50 MB, then open, download and delete them; two people with the same task open, who see each other's changes without a reload, also after the laptop was asleep
- [ ] Signed-in check of the Growth accounts and ad numbers, on a test account, as an admin, an SM executive and a client: edit and remove an account, and the account choices and links after it; the campaign list for several periods against Meta and Google (totals can be higher than before: the old list stopped at 1,000 rows); a campaign, ad set and ad page, with previous and next; the same in the client portal
- [ ] Signed-in check of the Growth overview, content, learning and reports, on a test account (opening a learning tab saves its settings), as an admin, an SM executive and a client: posts, followers and one post with previous and next, for several periods, on Instagram and Facebook; the learning tab of a campaign, ad set and ad; propose a benchmark as an executive, approve and reject it as an admin, save one directly, "Dismiss", the history; a PDF for organic and for ads
- [ ] Signed-in check of what Growth asks Meta and Google, on a test account, with the keys in `server/.env`, as an admin, an SM executive and a client: connect an Instagram, a Facebook and a Meta Ads account, and one that exists already; Refetch, and compare the numbers with Meta; cancel halfway and close the tab halfway, then look at the old numbers; two people who Refetch the same account; age, gender and placement of a campaign, ad set and ad; a Facebook Page for this month and for 90 days; someone in sales, who may do none of it. Google Ads when its keys are there
- [ ] Owner: a value for `GEMINI_API_KEY` in `server/.env`. Without it Pulse only says that it is not set up
- [ ] Signed-in check of Pulse, with the key in `server/.env`, as an admin, an SM executive and a client: the suggestions, a question about an account, a campaign, an ad set, an ad and a post, and the numbers against the page; a link in an answer; a second question; close the panel or go to another page while it answers; "Start a new chat" while it answers; someone in sales, who may not ask
- [ ] Owner: `RESEND_API_KEY` and `EMAIL_FROM` in `server/.env`, and later on Render ([keys](../README.md#keys)). Without them nothing is emailed: a meeting is saved with a message, a report is not sent
- [ ] Signed-in check of the two emails, with the keys and the owner's OK to send: a meeting with two attendees, and one that ends on the next day, with the calendar file opened in Gmail and Outlook; a report to two addresses; as an admin, a sales executive (meeting only) and an SM executive (report only)
- [ ] 7. Compare CRM, Tasks, Growth and Pulse in the client with DayFlow's pattern and [RULES.md](./RULES.md), and remove what is more than they need (the other areas are done). Clean up and prepare Vercel (`vercel.json`, no `.htaccess`, no `deploy.yml`), then check every role
- [ ] 8. Go live on Vercel and Render, then remove the old site, the edge functions and their secrets ([list](./DEPLOY.md#what-to-remove-after-go-live))
- [ ] 9. Desktop app with Tauri, copied from DayFlow ([how](./DEPLOY.md#desktop-app-after-the-refactor))
- [ ] Owner, before step 8: decide on Vercel Pro (the free Hobby plan is for non-commercial use only), and have access to the domain's DNS at Hostinger. The domain is registered at GoDaddy: do not change its nameservers
- [ ] Owner, before step 9: a square logo (1024 × 1024 PNG) for the app icon, the app id (`com.digicarotene.app` is suggested; hard to change after a release), and the sign-in return address in Supabase

## On hold until the refactor is live

**Owner**

- [ ] Sign up once with a new email to check that the confirmation email arrives (Resend as custom SMTP, `/auth?form-type=login` allow-listed). Then review existing users.
- [ ] Check the first manager and sales logins when they are added. Those roles were tested only in a local copy.
- [ ] Check the Tasks pages: shell, lists, drawer, task page, and dragging rows and cards. Tell Sai what changed: people "dependencies" became followers, clients are never assignees, clients see only tasks marked visible to them, and emoji reactions were left out.
- [ ] Signed-in check of the CRM screens and restyled tables.
- [ ] Delete the Hostinger crons.
- [ ] Google Ads: get the four Google keys before connecting the first account ([DEPLOY.md](./DEPLOY.md#connect-google-ads)).

**Build**

- [ ] Tasks redesign, step 4: dialogs.
- [ ] Reduced motion for the Framer Motion transitions.
- [ ] Brand audience, voice, touch icon, theme colour and share image, `TBD` in the brand manifest.
- [ ] Pulse knowledge retrieval (RAG): awaiting a decision ([brief](./product/Pulse_RAG_Manager_Brief.pdf)).

**Later task phases.** Nothing here starts unasked. Spec: [Developer Requirements v1](./product/specs/Digi%20Carotene%20Task%20Management%20-%20Developer%20Requirements%20v1.pdf); where it differs from the app, the app wins.

| Phase | Scope |
|-------|-------|
| 10 | Inbox: done and snooze, more notification types, automatic followers |
| 12 | Scheduled jobs: due reminders, overdue escalation at 0 / 24 / 48 / 72 h, 09:30 summary in the app |
| 13 | Calendar and timeline |
| 14 | Capacity (10:00–19:00 IST, Mon–Sat, 7 h a day) and workload grid |
| 15 | Recurring tasks and templates |
| 16 | Time tracking, one timer per user |
| 17 | Automations |
| 18 | Reports: on-time rate, throughput, ageing, CSV |
