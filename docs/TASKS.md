# Tasks

What is done and what is left for the seven features. Update after every change.

Last updated: 2026-12-28 IST.

## 1. Production plans

- [x] Plan, contents and three approvals
- [x] "Shoot completed" asks for the posting day and time, and puts the content in the calendar
- [x] Live

## 2. Google Ads

- [x] Connect form, sync of the last 90 days, "Update numbers", results pages
- [x] Live, with the first account connected
- [ ] Owner: connect the other client accounts ([how](./CONNECTED_ACCOUNTS.md#connect-a-client))
- [ ] Owner: delete the two old OAuth clients in the Google Cloud project

## 3. Email alerts

- [x] Meeting invites, changes and deletions, growth reports, client portal invites
- [x] Alerts for tasks, mentions, leads and approvals ([which ones](./ARCHITECTURE.md#emails))
- [x] Live

## 4. Notifications

- [x] Bell, page, live updates, mark as read
- [x] Mentions, replies, tasks, leads and post approvals
- [x] Production plans, shoots and tasks due today
- [x] Live

## 5. Organisations

Built, and in testing on a [test project](./DEPLOY.md#test-project). **Not live yet.**

- [x] Create an organisation, with its own team, clients, roles, settings, keys and data
- [x] Tests that try every table and function as another organisation
- [ ] Test two organisations in both directions: team portal, client portal, share link, live updates
- [ ] Owner: go live in this order: backup, `ORGANISATION_KEYS_SECRET` on [Render](./DEPLOY.md#the-server), the script for the [live database](./DEPLOY.md#database-migrations), then `dev` into `main`
- [ ] Owner: right after it, enter Digi Carotene's Meta and Google Ads keys in Settings → Organisation, and then remove the old ones from Render

## 6. Real-time chat

Not started. After organisations are live.

- [ ] Owner: decide who chats with whom
- [ ] Build the chat

## 7. File storage for tasks

Not started. After organisations are live.

- [ ] Storage with access rules
- [ ] Upload, preview and delete files on a task
