# Tasks

Only what is left. Update after every change. History is in `git log`.

Last updated: 2026-12-24 IST.

## Next

Live since 2026-12-23 ([where everything runs](./DEPLOY.md#where-everything-runs)), on the `dc_` tables since 2026-12-24.

- [ ] The rest of the signed-in check below, now on the new tables
- [ ] Owner, later: delete the old tables ([read first](./DEPLOY.md#the-old-tables)). It can't be undone. In the project root:

  ```bash
  psql -h aws-1-ap-northeast-1.pooler.supabase.com -p 5432 -U postgres.zobqjcjljathvastszep -d postgres -v ON_ERROR_STOP=1 --single-transaction -f supabase/switch/drop_old_tables.sql
  ```

- [ ] Owner: remove the old site, the edge functions and their secrets ([list](./DEPLOY.md#what-to-remove-of-the-old-site))
- [ ] Owner: move Vercel from Hobby to Pro. Hobby is for non-commercial use only
- [ ] Owner: disconnect this repository from the older Vercel project `digi-carotene` on Farhan's account
- [ ] Owner, before the desktop app: the app id (`com.digicarotene.app` is suggested; hard to change after a release), and the sign-in return address in Supabase
- [ ] Desktop app with Tauri, copied from DayFlow ([how](./DEPLOY.md#desktop-app))

## The signed-in check

One round with real logins, on test records and a test Growth account: the database is live. Growth needs the Meta key, Pulse and emails need the keys above, and emails also the owner's OK to send.

**Logins** ([test accounts](./TEST_ACCOUNTS.md), one click in development): admin (A), project manager (M), SM executive (E), sales manager (SM), sales executive (SE), client (C), a second client, a client without any work, and a new email address. The manager and sales roles were tested only in a local copy.

**Done on 2026-12-23 as admin, on the live site:** every page of the team portal opens, also at phone width, without an error (Growth and Analytics not looked at). Test records were added, changed and deleted for clients, team members with their assignments, all three kinds of projects, plans and their content, posts, project chat, to-dos, tasks (subtask, checklist, comment, review, saved view), leads (note, call, meeting, task, stage) and assignment rules. The points below stay open for the other roles, the client portal, emails, files, Growth and what is not in this list.

**Leaves something behind:** a CRM picklist value can't be deleted, only switched off. A removed lead stays in the "Deleted" list. A deleted task file stays in storage. A new task notifies the other admins.

**On every list:** open it, add, edit, delete, and bulk delete where the page has it. A delete from a record's own page goes back to the list.

1. [ ] **Sign in:** Google and password; sign up with the new email, and see that the confirmation email arrives; open a reset and an invite email on another device, and one of them a second time; sign up twice before confirming, and see if a second email arrives; two tabs; sign out; the Account page. After an hour, Tasks, chat, attachments, Pulse and Growth still work.
2. [ ] **Clients and team** (A, and one other role): a login linked by email; the [cases of the portals](./EDGE_CASES.md#portal-management): invite a client, change and clear an email, use one from the other list, make a client inactive and active again, the only admin; delete two members, one of them with work; assign and end projects; client history and sales history; the client and member pickers in other areas; the client portal.
3. [ ] **Projects,** all three kinds (A, M, E): close and reopen; the team after an edit; assign and end from the team member page; M hands a project over; E changes the social links; Promised posts against the posts of the month; the project page with its posts; the client portal; the project pickers in posts and tasks; the menus of E and of an editor: Production plans and Tasks.
4. [ ] **Posts** (A, M, E): calendar, list, day and post page; several days at once; the status on the Dashboard; the Late and Changes lists; set the status of several late posts; edit a post that is posted; a backdated post by E, approved and rejected by A and by M; reports and the client portal still show posts.
5. [ ] **Production plans and shoots** (A, M, C): content: add, edit, duplicate, delete, each approval by the person who may give it, "Shoot completed", move to posts, the post page of moved content; assign and end from the team member page; C approves content, books and cancels a shoot; A and M edit, complete, cancel and delete one; two people book the same time.
6. [ ] **Share links** (A, M): copy the link of a project and of a plan twice (the same link) and open both in a private window; a link that was sent out before; no button for anyone else.
7. [ ] **Notifications and to-dos** (A, M): the number on the bell, dismiss, approve and reject; a new task, a new lead and a new approval request reach another member; to-dos on the Dashboard and in Tasks, My to-dos: add, edit, tick with Undo, search, delete.
8. [ ] **Chat** (A, M, a team member, C): project chat: write, mention, edit, delete, refresh; the chat window in both portals: three tabs, the number on the icon, mark all as read, a row scrolls to its message, hide a row; the chat of a task, with a reply and a file.
9. [ ] **Dashboard, Analytics & Reports** (A, M, E, someone in sales): the numbers against the Posts, Clients and Projects pages; the status of a post of today; What needs you, Today and Next shoots show only the person's own work; the switch in What needs you; Posts on time against the calendar; a row for many opens a list with the same number; This month; every report; the clients report of a month with several statuses, and its link in another tab.
10. [ ] **Task lists** (A, M, E): All tasks, My tasks and a teammate's; every filter, saved views, search; quick add, duplicate; status from the buttons, the board and the list, with a reviewer, a reason, open subtasks and blockers; drag rows and cards; an overdue task to another day; every bulk action and "Undo"; tasks on the project page and in Needs Attention; two people edit the same task.
11. [ ] **One task,** page and drawer (A, M, E, C): open by key, by link and with J and K; title and priority with "Undo"; subtasks from the quick line and the form; checklist, also an item turned into a subtask; blockers; activity; a task key in a comment and in project chat; the client's list, task and subtask pages; a half-written comment is still there after Edit.
12. [ ] **Comments, files, live updates** (A, M, E, C): write, mention, reply, edit and delete; the unread number in the list, and that it goes away; several files on a task and on a comment, one over 50 MB, then open, download and delete them; two people with the same task open see each other's changes without a reload, also after the laptop was asleep.
13. [ ] **Leads,** list and board (A, SM, SE): duplicates; drag a card, to Lost and to Won too; every bulk action and restore; merge; saved views and columns; Move on the board; import a small file in all three duplicate modes, export; then edit, move, merge and remove from the lead page.
14. [ ] **Lead page, Follow-ups, Meetings** (A, SM, SE): add a note, meeting and task; "Log what happened" with a next follow-up; edit and delete a note of your own and of someone else; mark as done, reschedule, first contact; Follow-ups for everyone, one person and another day; convert a lead with a first project and an invite, and link one to a client that exists; change a planned meeting and add the result of a past one; the last tab of Follow-ups; the sales history on the client page.
15. [ ] **CRM settings, Overview, audit log** (A, SM, SE): save, rename, reorder and switch off on test values, and put them back; a test rule; the alert switch; Overview for several periods and owners; the filters and pages of the audit log; the lead cards and the badge on the Dashboard.
16. [ ] **Growth accounts** (A, E, C; someone in sales may do none of it): connect an Instagram, a Facebook and a Meta Ads account, and one that exists already; edit and remove one, and the account choices and links after it. Update numbers and compare with Meta; cancel halfway, close the tab halfway, then look at the old numbers; two people update the same account. Google Ads when its keys are there.
17. [ ] **Growth numbers** (A, E, C, in both portals): the campaign list for several periods against Meta and Google; a campaign, ad set and ad, with previous and next, and their age, gender and placement; the overview, posts, followers and one post with previous and next, for several periods, on Instagram and Facebook; a Facebook Page for this month and for 90 days; a PDF for organic and for ads.
18. [ ] **Learning** (A, E, C): the tab of a campaign, ad set and ad; propose a benchmark as E and as C, approve and reject it as A, save one directly, also with a click rate target below 1%, "Hide", the history. On the Ads page, Need attention and Columns.
19. [ ] **Client report** (A): send one by email to yourself, and open the PDF.
20. [ ] **Pulse** (A, E, C; someone in sales may not ask): the suggestions; a question about an account, a campaign, an ad set, an ad and a post, and the numbers against the page; a link in an answer; a second question; close the panel or go to another page while it answers; "Start a new chat" while it answers; Stop, then Ask again.
21. [ ] **Emails:** a meeting with two attendees, and one that ends on the next day, with the calendar file opened in Gmail and Outlook (A, SE); a report to two addresses (A, E). SE may send no report, and E no meeting.
22. [ ] **Client portal** (C): the numbers on Home against the lists; approve a content; ask for a change in a plan, then check that the team sees "Rejected by client"; answer a waiting task; projects of all three kinds, posts, plans; tasks and Growth open; the client without any work; sign out and in as the second client.

## Owner

- [ ] Google Ads: get the four Google keys before connecting the first account ([how](./DEPLOY.md#connect-google-ads)).
- [ ] Review the existing users.
- [ ] Tell Sai what changed in Tasks: people "dependencies" became followers, clients are never assignees, clients see only tasks marked visible to them, and emoji reactions were left out.

## Questions for the owner

- [ ] Clients see the card "Need attention" on their Ads page. Keep it?
- [ ] Connected accounts calls numbers old after 7 days, the results pages warn after 24 hours. Is that right?
- [ ] "Reach" of ads in the client report adds up the daily reach, so it counts people more than once, and "Frequency" follows from it. Keep both or drop them?
- [ ] The client report shows only the followers of a Facebook Page. Should it ask Facebook for the live numbers?
- [ ] When a post is rewritten, does its approval go back to Waiting?
- [ ] Does an SM executive need approval to move an existing post to a past date? Today only a new post needs it.
- [ ] Should "Posted as planned" be in "Set status"? Today "Posted" saves the current time.
- [ ] Should the rejection of plan content by the team store a reason?
- [ ] Promised posts are counted per month. That was assumed, not confirmed.
- [ ] The CRM setting "Calls without an answer" is saved but does nothing. Remove it or build it?
- [ ] Should the page keep its scroll position when the task tabs change?
- [ ] Should the client page show whether the client is invited or has signed in?
- [ ] Should the leads board show the services of a lead again?

## Later

- [ ] Clients approve posts, or ask for changes, in the client portal. Today they only read them. Needs a new access rule.
- [ ] Sales report: a lead that was won twice in the period counts twice in Won and Win rate, but only once in Won value and in the lead list. "Due today" at the top leaves out follow-ups from earlier today, its lead list shows them.
- [ ] Scheduled emails of the old site: daily post digest, daily task digest, sales reminders, overdue follow-ups. They run without a signed-in user, so they need the Supabase service role key, which [RULES](./RULES.md#server) forbids: the owner decides first.
- [ ] Brand audience and voice, `TBD` in the brand manifest.
- [ ] Privacy and terms pages: the owner supplies the texts.
- [ ] Owner: check the facts on the public pages: the listed services, opening hours, phone, WhatsApp and the email at `digicarotene.com`.
- [ ] A client who asks for a change in a plan can't write the reason there. Needs a new column.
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
