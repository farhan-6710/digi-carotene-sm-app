# Tasks

Only what is left. Update after every change. History is in `git log`.

Last updated: 2026-12-22 IST.

## Next: the refactor

Client and Express server in plain JavaScript, no edge functions ([what changes](./ARCHITECTURE.md#the-refactor)). On the `dev` branch, with no database changes.

- [ ] Owner: a Render workspace for the server, separate from DayFlow's or paid, and an UptimeRobot monitor ([how](./DEPLOY.md#the-server-after-the-refactor)). Needed at step 8
- [ ] 1. Move the app to `client/` and convert it to JavaScript, the 17 shadcn files too (`.tsx` to `.jsx`, and `"tsx": false` in `components.json`, which is `true` now). Tests move to Vitest in `client/test/`
- [ ] 2. New folders and simple names for the shared parts
- [ ] 3. Server base and login
- [ ] 4. Move each area to the API and give it simple names, simplest area first
- [ ] 5. Tasks, with live updates and attachments
- [ ] 6. Growth and Pulse
- [ ] 7. Clean up, then check every role
- [ ] 8. Go live, then delete the edge functions, their secrets and the PHP key loader
- [ ] 9. Desktop app with Tauri, copied from DayFlow ([how](./DEPLOY.md#desktop-app-after-the-refactor))
- [ ] Owner, before step 9: a square logo (1024 × 1024 PNG) for the app icon, the app id (`com.digicarotene.app` is suggested; hard to change after a release), and the sign-in return address in Supabase

### New names

Rule: [Names](./RULES.md#names). Take a row out when it is done. Look at what each one shows before renaming it, and rename anything else like it on the way.

| Now | New | Step |
|-----|-----|------|
| `ShellSidebar`, `ShellSidebarContent`, `AppShellLayout` | `Sidebar`, `SidebarContent`, `SidebarLayout` | 2 |
| `ShellNavLink`, `ShellNavGroup`, `ShellNavBadge` | `SidebarLink`, `SidebarGroup`, `SidebarBadge` | 2 |
| `ShellBrandLink`, `ShellQuickActionCard` | `SidebarLogo`, `SidebarQuickAction` | 2 |
| `ShellNavSearch`, `PortalUserHeaderMenu` | `HeaderSearch`, `HeaderAccountMenu` | 2 |
| `useTeamShellConfig`, `useClientShellConfig`, `shellConfig` | `useTeamSidebar`, `useClientSidebar`, `sidebarLinks` | 2 |
| `Phantom`, `EmptyDash`, `SelectionMark` | `LoadingSkeleton`, `EmptyCell`, `CheckboxIcon` | 2 |
| `DirectoryTable…`, `DirectoryPagination` | `DataTable…`, `TablePagination` | 2 |
| `DirectoryBulkCheckbox`, `DirectoryBulkDeleteBar` | `RowCheckbox`, `BulkDeleteBar` | 2 |
| `ListingFiltersChrome`, `ListingFiltersSheet` | `TableFilters`, `MobileFilters` | 2 |
| `ListingMoreFilters`, `ListingSearchInput` | `MoreFilters`, `TableSearchInput` | 2 |
| `DateFiltersTwo`, `PageShell`, `PageTransitionMain`, `StatCardShell` | `DateFilters`, `PageLayout`, `PageTransition`, `StatCard` | 2 |
| `isDirty` | `hasUnsavedChanges` | 4 |
| `clientsDirectory`, `postsDirectory` and the other `…Directory` constants | `clientsTable`, `postsTable`, … | 4–5 |
| `projectStoreService`, `projectSeatsService` | `projectsService`, `projectTeamService` | 4 |
| `MyDay…`, `useMyDayQuery` | `Today…` (the page is called Today) | 4 |
| `useLeadCloseFlow`, `LeadCloseFlowDialogs` | `useCloseLead`, `CloseLeadDialogs` | 4 |
| `LeadsStatusStrip`, `CrmSettingsRail` | `LeadStatusCounts`, `CrmSettingsMenu` | 4 |
| `useTransitionFlow` | `useChangeTaskStatus` | 5 |
| `runAdBackfill`, `runInstagramBackfill`, `useBackfillModal` | `syncMetaAds`, `syncInstagram`, `useSyncProgress` | 6 |
| `adMasters`, `adsetMasters`, `AssistantMark` | `ads`, `adSets`, `AssistantLogo` | 6 |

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
