# Tasks

Only what is left. Update after every change. History is in `git log`.

Last updated: 2026-12-24 IST.

## Simplify and fix the features

A refactor for simplicity, from the audit of 2026-12-24. In order of priority, one point at a time. Each point says the problem, then the solution.

- Before removing anything in 9 to 14, ask the team whether they plan to use it.
- A change of tables, access rules or emails needs the owner's OK first ([RULES](./RULES.md#safety-and-scope)).

### Fix first: people miss things

- [ ] **1. Notifications:** the old ones are removed, and the new page shows sample data. Build the real ones in the [agreed shape](./ARCHITECTURE.md#notifications-and-to-dos): a new table, one row per event only for the people involved, bulk leads grouped, and "Mark all as read" that is saved.
- [ ] **2. Mentions and comments:** a mention or reply reaches nobody yet; the ids of the mentioned people are saved with each comment. Make each one a notification.
- [x] **3. Project and task chat:** there were two message systems plus a chat window. Tasks now have simple comments; the project chat, the chat window and its icon are removed.
- [ ] **4. Website contact form:** it only opens the visitor's email app or WhatsApp, so no lead is saved. Save it straight into Leads; the database function `submit_website_lead` already exists.
- [ ] **5. Emails:** no reminders are sent, and deleting a meeting doesn't tell its attendees. Add one daily summary email and a cancellation email. The daily email runs without a signed-in user, so it needs the service role key, which [RULES](./RULES.md#server) forbids: the owner decides first.

### Fix next: daily work doesn't flow

- [ ] **6. Lead follow-ups:** most open leads have no next step. Ask for one after every call or stage change.
- [ ] **7. Post statuses:** there are six, but only "Editing" and "Posted" are in use, and many posts are past their date. Cut them to about four and clean up the late posts once.
- [ ] **8. Client approval:** clients can approve plan contents but only read posts. Add "Approve" and "Ask for a change" to posts. Decide too whether a rewritten post needs approval again.

### Then simplify or remove

- [ ] **9. Task extras:** files are removed. Blockers, checklists, saved views and reviewers have never been used either, and stay for now. Decide later which of them go.
- [ ] **10. CRM extras:** saved views and assignment rules are unused, and the setting "Calls without an answer" does nothing. Remove all three.
- [ ] **11. Ads Learning:** about 2,700 lines of code serve one saved benchmark. Replace it with one simple target per campaign.
- [ ] **12. Lead tasks:** they do nearly the same job as follow-ups. Keep only follow-ups.
- [ ] **13. Three kinds of projects:** each has its own tables and pages, but Development and Other are hardly used. Merge them into one project with a type.
- [ ] **14. Production plans:** they repeat the fields of a post, and no post came from a plan. Make a plan a group of posts.

## Owner

- [ ] Run the SQL of points 1, 3 and 9, **after** the new code is live: the code from before stops working without these tables. It deletes the old notifications for good. In the project root:

  ```bash
  psql -h aws-1-ap-northeast-1.pooler.supabase.com -p 5432 -U postgres.zobqjcjljathvastszep -d postgres -v ON_ERROR_STOP=1 -f supabase/update_live_database.sql
  ```

  Then delete the empty bucket `task-attachments` in Supabase → Storage, and the file `supabase/update_live_database.sql`.
- [ ] Later: delete the old tables ([read first](./DEPLOY.md#the-old-tables)). It can't be undone. In the project root:

  ```bash
  psql -h aws-1-ap-northeast-1.pooler.supabase.com -p 5432 -U postgres.zobqjcjljathvastszep -d postgres -v ON_ERROR_STOP=1 --single-transaction -f supabase/switch/drop_old_tables.sql
  ```

- [ ] Remove the old site, the edge functions and their secrets ([list](./DEPLOY.md#what-to-remove-of-the-old-site))
- [ ] Move Vercel from Hobby to Pro. Hobby is for non-commercial use only
- [ ] Disconnect this repository from the older Vercel project `digi-carotene` on Farhan's account
- [ ] Before the desktop app: the app id (`com.digicarotene.app` is suggested; hard to change after a release), and the sign-in return address in Supabase
- [ ] Google Ads: get the four Google keys before connecting the first account ([how](./DEPLOY.md#connect-google-ads)).
- [ ] Review the existing users.
- [ ] Tell Sai what changed in Tasks: people "dependencies" became followers, clients are never assignees, clients see only tasks marked visible to them, and emoji reactions were left out.

## Questions for the owner

- [ ] Clients see the card "Need attention" on their Ads page. Keep it?
- [ ] Connected accounts calls numbers old after 7 days, the results pages warn after 24 hours. Is that right?
- [ ] "Reach" of ads in the client report adds up the daily reach, so it counts people more than once, and "Frequency" follows from it. Keep both or drop them?
- [ ] The client report shows only the followers of a Facebook Page. Should it ask Facebook for the live numbers?
- [ ] Does an SM executive need approval to move an existing post to a past date? Today only a new post needs it.
- [ ] Should "Posted as planned" be in "Set status"? Today "Posted" saves the current time.
- [ ] Should the rejection of plan content by the team store a reason?
- [ ] Promised posts are counted per month. That was assumed, not confirmed.
- [ ] Should the page keep its scroll position when the task tabs change?
- [ ] Should the client page show whether the client is invited or has signed in?
- [ ] Should the leads board show the services of a lead again?

## Later

- [ ] Desktop app with Tauri, copied from DayFlow ([how](./DEPLOY.md#desktop-app))
- [ ] Sales report: a lead that was won twice in the period counts twice in Won and Win rate, but only once in Won value and in the lead list. "Due today" at the top leaves out follow-ups from earlier today, its lead list shows them.
- [ ] Brand audience and voice, `TBD` in the brand manifest.
- [ ] Privacy and terms pages: the owner supplies the texts.
- [ ] Owner: check the facts on the public pages: the listed services, opening hours, phone, WhatsApp and the email at `digicarotene.com`.
- [ ] A client who asks for a change in a plan can't write the reason there. Needs a new column.
- [ ] Pulse knowledge retrieval (RAG): awaiting a decision ([brief](./product/Pulse_RAG_Manager_Brief.pdf)).

**Later task phases.** Nothing here starts unasked. Spec: [Developer Requirements v1](./product/specs/Digi%20Carotene%20Task%20Management%20-%20Developer%20Requirements%20v1.pdf); where it differs from the app, the app wins.

| Phase | Scope |
|-------|-------|
| 10 | Inbox: done and snooze, automatic followers |
| 12 | Scheduled jobs: due reminders, overdue escalation at 0 / 24 / 48 / 72 h, 09:30 summary in the app |
| 13 | Calendar and timeline |
| 14 | Capacity (10:00–19:00 IST, Mon–Sat, 7 h a day) and workload grid |
| 15 | Recurring tasks and templates |
| 16 | Time tracking, one timer per user |
| 17 | Automations |
| 18 | Reports: on-time rate, throughput, ageing, CSV |
