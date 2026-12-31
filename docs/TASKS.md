# Tasks

Only what is open, the most important first in each section. Delete a line when it is done.

## Test

- [ ] In the running app, nobody has tried yet: client notifications, team invites, files on tasks, logo upload, numbers that load by themselves, stars, intake form, Organisations page, deleting an organisation
- [ ] The changed screens: Follow-ups, Meetings, log a call, task steps and bulk changes, moving a shoot
- [ ] Client portal, shoots with two logins, rights of a team member, posts and production plans
- [ ] A second organisation on the live site

## Owner

- [ ] Before the next release to `main`, in the SQL Editor: run `live-build-features`, `live-simplify-tasks` and `live-unused-setting` in this order, [mark the owner of the app](./DEPLOY.md#mark-the-owner-of-the-app), then compare with `check-live-database`
- [ ] Desktop app, after that release: the [steps before the first build](./DEPLOY.md#desktop-app), then build and test it on macOS and Windows
- [ ] Decide who chats with whom
- [ ] Connect the Google Ads accounts of the other clients ([how](./CONNECT_META_AND_GOOGLE.md#4-get-access-to-the-accounts-of-a-client))
- [ ] Remove what is left of the old site: its Edge Function secrets in Supabase, its files and crons at Hostinger, the three `FTP_*` secrets in GitHub
- [ ] Delete the two old OAuth clients in the Google Cloud project
- [ ] Check if the second Vercel project, `digi-carotene`, is still needed: it also deploys on each push to `main`

## Build

- [ ] Send client reports on a schedule
- [ ] CRM: booking pages, inbox, scorecard
- [ ] Real-time chat, after the owner's decision
- [ ] Organisations: payments

## Code

- [ ] Ads pages: old numbers show two "Update numbers" buttons. Remove `onRefetch` and its button from `NumbersAgeNotice`, and pass it no more in `AdsPage` and `AdItemHeader`
- [ ] Check the email of a client with `isEmail`: `clientColumns.js` has its own, looser pattern
- [ ] Replace the 30 nested `? :` (in 23 files) with early returns or a small component, first in `SalesReportPage`, `ClientReportPdfPage`, `AssignmentRulesCard`, `PostsDayPanel` and `DashboardCard`
- [ ] `LeadImportSheet`: give each step its content and its buttons in one place, not ten checks of `step`
- [ ] `MyTasksPage`: move the buttons above the list and their numbers out of the page
- [ ] `LeadTimelineItem`: move the row with the author and the buttons into its own component
- [ ] (database) Drop columns that nothing reads: `locked_kpis` and `edited_kpis` of `dc_growth_benchmarks`, `cancelled_at` and `reopened_count` of `dc_tasks`, `converted_at` and `deleted_by` of `dc_leads`
- [ ] (database) Drop two indexes that no query here needs: `dc_lead_follow_ups (follow_up_date)` and `dc_lead_stage_history (to_stage, changed_at)`
- [ ] Write once: "You don't have permission to do that." (11 controllers), the shortest password (2 client files), `DAY_MS` (5 client and 2 server files) and `IST_OFFSET_MS` (2 client files)
- [ ] Remove `@tauri-apps/api` from `client/package.json`: no code imports it, and the two plugins bring their own
- [ ] Remove props that do nothing: `disabled` of `UploadButton`, `className` on `TableFilters` in `ProjectTasksSection`, and `placeholder` of `ClientSelect`, which is always "Select client"
- [ ] `.claude/`: `stop-check.mjs` still handles TypeScript and `_to_delete/`, and `settings.json` names `db:push` and `db:status`, which no longer exist
