# Tasks

Only what is open, the most important first in each section. Delete a line when it is done.

## Test

- [ ] In the running app, nobody has tried yet: client notifications, team invites, preview and download of a file, logo upload, intake form, pausing and deleting an organisation
- [ ] An email alert arrives from the live site: let a teammate assign you a task
- [ ] The changed screens: Meetings, bulk changes of tasks, moving a shoot
- [ ] Client portal, shoots with two logins, rights of a team member, posts and production plans
- [ ] A second organisation on the live site

## Owner

- [ ] Desktop app: the [steps before the first build](./DEPLOY.md#desktop-app), then build and test it on macOS and Windows
- [ ] Decide who chats with whom
- [ ] Connect the Google Ads accounts of the other clients ([how](./CONNECT_META_AND_GOOGLE.md#4-get-access-to-the-accounts-of-a-client))
- [ ] Remove what is left of the old site: its Edge Function secrets in Supabase, its files and crons at Hostinger, the three `FTP_*` secrets in GitHub
- [ ] Terms and a privacy policy, before the first paying agency
- [ ] Delete the two old OAuth clients in the Google Cloud project
- [ ] Check if the second Vercel project, `digi-carotene`, is still needed: it also deploys on each push to `main`

## Build

- [ ] Send client reports on a schedule
- [ ] CRM: booking pages, inbox, scorecard
- [ ] Real-time chat, after the owner's decision
- [ ] Organisations: payments

## Code

- [ ] Meta: compare the numbers with Meta Ads Manager and Instagram, now that all calls use v27.0
- [ ] Follow-ups: the "All" tab loads all activities ever. Send it in pages when it feels slow
