# Tasks

Current work. Plan and per-phase checklists: [REFACTOR_PLAN.md](./REFACTOR_PLAN.md). Update this file at the end of every step.

## Now

| # | Task | Status |
|---|------|--------|
| 0 | Audit, cleanup, docs, refactor plan | Done 2026-12-07 — waiting for owner review + commit |
| 1 | Phase 1 — Foundation and patterns (Opus) | Done 2026-12-07 — waiting for owner review + commit |
| 2 | Phase 2 — Reference features (Opus) | Done 2026-12-07 — waiting for owner smoke (see below) + commit |
| 3 | Phase 3 — Team operations and delivery (lighter model) | Not started |
| 4 | Phase 4 — Growth & analytics (lighter model) | Not started |
| 5 | Phase 5 — Client portal, CRM, PHP, final sweep (lighter model) | Not started |
| 6 | Sales CRM feature work | After Phase 5 |

## Brand strings not yet on the manifest (outside `src/`)

Owner decision needed before changing these (Step A left them alone):

- `supabase/functions/assistant/*` — “Digi Carotene” / Pulse instructions
- `scripts/php/*.php` — digest subjects, ICS PRODID, Resend from-name, report copy (`config.php` never touch)
- Future migrations that hard-code the agency name
- `team-management/constants/adminSecurity.ts` — company email domains (`digicarotene.com` / `.in`) are security rules, not brand copy; ask before moving them onto the manifest

## Waiting on the owner

- [ ] **Phase 2 smoke test** (browser) before Phase 3:
  - SM, dev and other projects: create, edit and delete; socials-only edit; bulk delete
  - Tasks: create and edit, including ETA, assignees and dependencies
  - Task chat: @ and / mentions, edit and delete
  - Subtasks, including status-only edit
  - Client-portal tasks
  - Public home page: brand text and portal cards
- [ ] Review and commit the pre-refactor cleanup and docs.
- [ ] Review and commit Phase 1 (smoke-test sign in, sign out, nav search, date filters, CRM assignment rules, theme toggle in both portals).
- [ ] Review and commit Phase 2 (after smoke above).
- [ ] Apply the `CLAUDE.md` (new) and `AGENTS.md` (shortened to a pointer) drafts. The agent was not permitted to write these two files.
- [ ] Confirm `docs/RULES.md` matches the full "Simplicity-First Refactoring & Engineering Standards" text (written from a summary).
- [ ] Decide plan decisions D3–D12 (especially D7 feature renames and the package rename).
- [ ] Security findings from the 2026-12-07 audit (owner has them locally).
- [ ] Mock data shown as real (complexity item 11): keep, replace with real data, or hide — after the refactor.
- [ ] Remove dead service functions (complexity item 12)?
- [ ] Unclear files kept: `vercel.json` + `.vercel/` (deploy is Hostinger), `public/image.png` and `docs/image.png` (unreferenced), the two spec PDFs in `docs/` (public on deploy).
- [ ] Company email domains in `team-management/constants/adminSecurity.ts` — leave as security rules; ask before any brand/manifest move.

## Done

- 2026-12-07 — CORRECTIONS Round 2: form-dialog error fallbacks; option types in `types/`; `taskDialog.ts` split; `useProjectDialogState` left separate (remove toast order). Gates: tsc, lint 0/156, 88 tests, build.
- 2026-12-07 — Phase 2 complete: CORRECTIONS §1–3 (brand sole source, task patterns + `Result`/`useFormDialogState`, all listed tasks files ≤120); PLAYBOOK v2; gates: tsc clean, lint 0 errors / 157 `max-lines`, 88 tests, build OK.
- 2026-12-07 — Brand manifest (Step A): `brandManifest.json`, `BRAND` accessor, Vite `transformIndexHtml` for title/description only, `src/` hard-coded brand strings switched to `BRAND.*` (storage keys unchanged). D1 / MEMORY updated. Outside-`src/` leftovers listed above.
- 2026-12-07 — Phase 2 (continued): `TaskChat` wired to `useTaskChatMentions` + Header/MessageList/MentionPicker/Composer/`useTaskChatView`; `TaskDialog` / `SubtaskDialog` / `useTaskDialog` (+ mutations + save util) split with `useDialogConfirm`; Growth `query: any` → `applyMetricDateRange` / `DateFilterQuery`; fixed 3 `exhaustive-deps` warnings (`AssistantLauncher`, `useManageAccounts` ×2).
- 2026-12-07 — Phase 2 (partial): all services moved to `src/services/<domain>/` (D6); SM/dev/other project services, dialogs, hooks, tables de-duplicated (`ProjectTables`, `seatActions`, `SimpleProjectDialog`, `useProjectDialogState`, `ProjectDirectoryTable`); `useDialogConfirm`, `useBulkSelectColumns`; project feature files all ≤ 120; tasks services split (`tasksService` reads, `taskMutationsService`, `taskLinksService`, `taskNotifyService`, `taskProjectIdsService`, `taskColumns`, `subtaskColumns`), tasks types and utils split; 28 new tests.

- 2026-12-07 — Phase 1: `max-lines` lint rule; route tables in `app/routes/`; per-domain `DB` map; shadcn-only `shared/ui/`; 23 foundation files split to ≤ 120 lines; no Supabase outside `services/`; 14 new util tests; [PLAYBOOK.md](./PLAYBOOK.md) v1.
- 2026-12-07 — Removed 42 unreachable source files, 5 dead helpers, 2 dead prop types; removed `next-themes` and `@fontsource-variable/geist`. Merged `docs/README.md`, `docs/auth-and-features.md` and root `DESIGN.md` into `PRD`, `ARCHITECTURE`, `SECURITY`, `DESIGN`; added `RULES`, `MEMORY`, `TASKS`, `REFACTOR_PLAN`, `.env.example`.
