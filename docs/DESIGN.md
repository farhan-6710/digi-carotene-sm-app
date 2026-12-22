# Design

Visual and UX system for both portals. Code structure: [ARCHITECTURE.md](./ARCHITECTURE.md). UI rules: [RULES.md](./RULES.md#ui).

## Tokens

Brand values (name, colours, fonts): `client/brand_manifest.js`. Tokens live in `client/src/index.css` (`:root` and `.dark`) and mirror the manifest's colours and fonts: change both together. Never hard-code hex values in components.

| Token | Use |
|-------|-----|
| `--primary` | buttons, links, active nav |
| `--chart-1…5` | Recharts series, in order |
| `--status-*` | post and task status colours |
| `--radius` | `0.5rem` |

Fira Code (`--font-mono`) is not loaded, so system mono shows. `ThemeProvider` toggles `.dark` and stores the choice in `localStorage`.

## Components

- Primitives: shadcn (`radix-nova` style, neutral base, CSS variables) in `client/src/shared/ui/`. Add new ones with the shadcn CLI; keep them unmodified where possible. `shared/ui/` holds shadcn files only.
- App building blocks in `client/src/shared/components/`: `PageHeader`, `PageShell`, `PageContent`, `StatsCards`, `DirectoryTable` + `DirectoryPagination`, `UnderlineTabs`, `SegmentedControl`, `ProfileCardHeader`, `BackLinkButton`, `Listing*` filters, `DatePicker`, `DateRangePicker`, `ErrorBanner`, `LoadingSpinner`, `DetailPageLoading`, `VirtualizedList`, `ConfirmationModal`, `SignOutConfirmationModal`.
- Form controls in `client/src/shared/components/`: `ComboBox`, `MultiSelect`, `MonthSelector`, `PasswordInput`. A control used by one feature lives in that feature (for example `TagInput` in CRM).
- Icons: `lucide-react` only.
- Charts: Recharts through shadcn `chart.jsx`. Shared: `ChartCard`, `DonutChart`, `HorizontalBarChart` in `shared/components/charts/`.
- Toasts: `sonner` through `showToast`.

## Patterns

| Need | Use |
|------|-----|
| Placeholder rows that fill the screen | `shared/utils/skeletonRowCount` |
| Card header with actions | `ProfileCardHeader` |
| Pencil in a clickable row, empty cell, mobile column label | `DirectoryRowEditButton`, `EmptyDash`, `MobileColumnLabel` |
| Task assignee text and badges | `formatAssigneeLabel`, `TaskPriorityBadge`, `TaskStatusBadge` |
| Page title + actions | `PageHeader` |
| Section with tabs that share one header (e.g. CRM) | Layout route renders the header + `UnderlineTabs` once and an `<Outlet />`; give it `handle: { transitionKey }` so tab switches do not re-animate the header. Child pages wrap their body in a section component that portals actions into the header (`CrmLayout`, `CrmPageHeader`, `CrmSection`) |
| Sub-pages of a record (detail tabs) | `UnderlineTabs` with `{ id, label, to }` items |
| List of records | `DirectoryTable` with `DirectoryPagination` (30 per page). Pass `count` for the title badge, `headerAside` for view tools, `filters` for a filter row, `footer` for a hook-driven pager, `mobileContent` for cards below `md`. Rows pad `px-4 py-3 sm:px-5` |
| Headline numbers | `StatsCards`: one card split into cells by hairlines. Same pattern by hand: `grid gap-px overflow-hidden rounded-xl border border-border bg-border` with `bg-card` cells |
| Any pill switch (view mode, period, tabs, small filters) | `SegmentedControl`: one rounded pill, active option filled with primary; sizes `sm` (inside cards and dialogs), `md` (default, page toolbars), `lg` (page-header filter bars such as `DateFiltersTwo`); `children` adds a control after a divider (how `DateFiltersTwo` adds Date range). Do not hand-roll pill buttons |
| Detail page | Top row: `BackLinkButton` left, period filter right. Profile card starts with `ProfileCardHeader` (eyebrow, title, actions on the right), then a hairline stat strip, then label / value rows |
| Work list + summary | Main column plus a side rail that is `lg:sticky lg:top-6` (CRM → Today) |
| Filters | `ListingFiltersChrome` / `ListingFiltersSheet` (sheet on mobile) + `ListingSearchInput` |
| Long lists / board columns | `VirtualizedList` (`useMeasuredWindow`, `virtualWindow`) |
| Destructive action | `ConfirmationModal` (sign out: `SignOutConfirmationModal` + `useSignOutConfirm`) |
| Loading | phantom-ui skeletons for content (tables fill the screen via `skeletonRowCount`); `LoadingSpinner` / `DetailPageLoading` for buttons and route checks. A refetch keeps the current content on screen; a write shows a small spinner on the row or button it changes |
| Error | `ErrorBanner` + `showToast("error", …)`; both reword raw database and network errors (`shared/constants/friendlyErrors`). When a list fails to load, hide it (`error && rows.length === 0`) so it never says "No … yet". Option lists toast a failed load and retry on the next open |
| Empty | Short sentence + primary action when the user can create one (`DirectoryTable` `emptyAction`, shown only when nothing is filtered) |

## Card style

- Cards: `rounded-xl border border-border bg-card shadow-xs`. Card header bar: `border-b px-4 py-2.5 sm:px-5`, title `text-sm font-semibold`, optional count badge `rounded-full bg-muted px-2 py-0.5 text-xs`.
- Field labels in strips and detail cards: `text-[11px] font-medium tracking-wide text-muted-foreground uppercase`.
- Filter controls are compact: `h-8 rounded-lg text-xs` (`FILTER_TRIGGER_CLASS`; one choice → `FilterSelect` (shadcn Select), many → `FilterMenu` (checkbox popover); also `MonthSelector`, `DateRangePicker`). Filter selects carry a placeholder ("All clients"), not a label above. Less used filters go behind `ListingFiltersChrome` `more` ("Filters · N" popover, sheet on mobile).
- Buttons use the standard shape (no `rounded-full` pills, no extra shadow); `size="sm"` inside cards and card headers.
- Active states use the primary colour sparingly: an underline (tabs), an inset bottom bar on a `bg-muted` cell (status strips), a flush rounded primary outline on hover for clickable strip cells (`STRIP_CELL_HOVER_CLASS`: flush, with the strip's inner radius; a plain square ring gets clipped at the strip's rounded corners).

## Motion

- All values in `client/src/shared/constants/pageMotion.js` (`MOTION_EASE`, `PAGE_MAIN_MOTION`, shell motions).
- Route transitions: `PageTransitionProvider` + `TransitionLink`. Section stagger: `PageContent`.
- No motion inside presentational components (e.g. stat cards).

## Layout

- Shell: sidebar + header (`AppShellLayout`, `ShellSidebar`). The sidebar collapses; **Compact sidebar** in Settings seeds the collapsed state.
- Mobile first. Phantom skeletons wrap content only while loading. Everything works at 375 px. The CRM board uses a per-card stage picker on mobile and drag-and-drop on desktop.
- Spacing and type scale: Tailwind defaults. Do not add custom sizes for one screen.
