# Tasks

What is done and what is left: first the roles and the lists with an order, then the six open features in order of priority. Update after every change. History is in `git log`.

Last updated: 2026-12-26 IST.

## Roles that admins make

- [x] Settings → Roles, and a role for every team member
- [x] The database, the server and the app ask the role for every screen and action
- [x] Old role code and test logins removed
- [x] Test accounts deleted from the live database
- [x] Live since 2026-12-26
- [ ] Check the live app with someone who is not an admin, and save a change

## Drag and drop for lists with an order

- [x] Pipeline stages, picklists, assignment rules, contents of a plan, checklist of a task
- [x] SQL run on the live database
- [x] Live since 2026-12-26
- [ ] Try it on a real phone, and save a new order

## 1. Production plans change

- [x] Plan, contents and three approvals
- [x] "Shoot completed" asks for the posting day and time, and puts the content in the calendar
- [x] Live

Ideas that are not decided: make a plan a group of posts, and let a client write why they ask for a change.

## 2. Google Ads

- [x] Connect form, sync of the last 90 days, "Update numbers", results pages
- [x] Google Cloud project with API access, and sign-in as a service account
- [x] First account connected on the live site on 2026-12-26, and its numbers match Google
- [ ] Owner: link the other client accounts to the manager account, then connect them ([how](./CONNECTED_ACCOUNTS.md#connect-a-client))
- [ ] Owner: delete the two old OAuth clients in the Google Cloud project, nothing uses them

## 3. Email alerts

- [x] Meeting invites and changes, the growth report, client portal invites
- [x] Email when a meeting is deleted
- [x] Emails for tasks, mentions, leads and approvals ([which ones](./ARCHITECTURE.md#emails))
- [ ] Deploy, then check one alert on the live site
- [ ] Daily summary or reminders. The owner decides first how: a timed email runs without a signed-in user, and [RULES](./RULES.md#server) forbid the service role key

## 4. Notifications

- [x] Bell, page, live updates, mark as read
- [x] Mentions, replies, tasks, leads and post approvals
- [x] Production plans, shoots and tasks due today
- [x] SQL run on the live database
- [x] Live since 2026-12-26

## 5. Real-time chat

- [x] Task comments with replies and mentions, live for the team
- [ ] The owner decides who chats with whom: the team, clients, or each project
- [ ] Build the chat. The old one was removed on 2026-12-24

## 6. File storage for tasks

- [ ] Storage with access rules. The empty bucket `task-attachments` in Supabase can be used again
- [ ] Upload, preview and delete files on a task. The old version was removed on 2026-12-24
