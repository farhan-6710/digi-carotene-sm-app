# Tasks

Only what is open, the most important first in each section. Delete a line when it is done.

## Test

- [ ] In the running app: client portal, shoots with two logins, rights of a team member, posts and production plans
- [ ] A second organisation on the live site

## Owner

- [ ] Remove what is left of the old site: its Edge Function secrets in Supabase, its files and crons at Hostinger, the three `FTP_*` secrets in GitHub
- [ ] Delete the two old OAuth clients in the Google Cloud project
- [ ] Connect the Google Ads accounts of the other clients ([how](./CONNECT_META_AND_GOOGLE.md#4-get-access-to-the-accounts-of-a-client))
- [ ] Check if the second Vercel project, `digi-carotene`, is still needed: it also deploys on each push to `main`
- [ ] Desktop app: add its addresses to `CLIENT_ORIGIN` on Render and its redirect address in Supabase, then build and test it on macOS and Windows ([steps](./DEPLOY.md#desktop-app))
- [ ] Decide who chats with whom

## Build

- [ ] Notifications for clients, such as "a plan needs your approval"
- [ ] Invite emails for team members
- [ ] Files on tasks: storage with access rules, upload, preview, delete
- [ ] Update the numbers of Social media and Ads automatically
- [ ] Send client reports on a schedule, after the automatic numbers
- [ ] CRM: intake forms, booking pages, inbox, scorecard, starred leads
- [ ] Real-time chat, after the owner's decision
- [ ] Organisations: payments, a page for the owner of the app, logo upload, deleting one in the app

## Code

- [ ] Simplify the most complex code: `FollowUpsPage`, `MeetingsPage`, `FollowUpsToDo`, `LogCallSheet`, `updateShootBooking`, and the database functions `dc_task_bulk` and `dc_task_transition`
- [ ] Remove `no_answer_nudge_attempts` from `dc_crm_settings`: nothing uses it
