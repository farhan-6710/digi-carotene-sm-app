# Design

Visual and UX system for both portals. Code structure: [ARCHITECTURE.md](./ARCHITECTURE.md). UI rules: [RULES.md](./RULES.md#ui).

## Logo

The source of truth is `client/brand/logo-source.png`. Every other file is made from it: when the logo changes, replace the source, then make all of these again. Paths are inside `client/`.

| File | Use |
|------|-----|
| `brand/logo-source.png` | the full logo, symbol above name. Not part of the website |
| `public/brand/logo-horizontal.png` | website header and footer, open sidebar |
| `public/brand/logo-mark.png` | the symbol alone: collapsed sidebar |
| `public/favicon.ico` | browser tab |
| `public/icons/apple-touch-icon.png` | iPhone and iPad home screen |
| `src-tauri/icons/` | the desktop app. Tauri expects exactly these names |

The logos are transparent and work in light and dark. In the app, take the path from `BRAND.logo`, never write it by hand.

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

- Primitives: shadcn (`radix-nova` style, neutral base, CSS variables) in `client/src/components/ui/`. Add new ones with the shadcn CLI; keep them unmodified where possible. `components/ui/` holds shadcn files only.
- App building blocks in `client/src/components/shared/`: `PageHeader`, `StatsCards`, `DataTable` + `TablePagination`, `UnderlineTabs`, `SegmentedControl`, `ProfileCardHeader`, `BackLinkButton`, `TableFilters` + `TableSearchInput`, `DatePicker`, `DateRangePicker`, `ErrorBanner`, `LoadingSpinner`, `DetailPageLoading`, `VirtualizedList`, `ConfirmationModal`, `UserAvatar`.
- The frame around every page in `client/src/components/layout/`: `SidebarLayout`, `Sidebar`, `HeaderSearch`, `HeaderAccountMenu`, `PageLayout`, `PageContent`, `PageTransition`, `SignOutConfirmationModal`.
- Form controls in `client/src/components/shared/`: `ComboBox`, `MultiSelect`, `MonthSelector`, `PasswordInput`, `TagInput` (tags or email addresses). A control used by one area lives in that area's folder (for example `components/crm/LeadSelectField`).
- Icons: `lucide-react` only.
- Charts: Recharts through shadcn `chart.jsx`. Shared: `ChartCard`, `DonutChart`, `HorizontalBarChart` in `components/shared/`.
- Toasts: `sonner` through `showToast`.

## Patterns

| Need | Use |
|------|-----|
| Placeholder rows that fill the screen | `utils/shared/skeletonRowCount` |
| Card header with actions | `ProfileCardHeader` |
| Pencil in a clickable row, empty cell, mobile column label | `RowEditButton`, `EmptyCell`, `MobileColumnLabel` |
| Picture of the signed-in user | `UserAvatar`: shows the initials when the picture cannot load |
| Task assignee text and badges | `formatAssigneeLabel`, `TaskPriorityBadge`, `TaskStatusBadge` |
| Page title + actions | `PageHeader` |
| Section with tabs that share one header (e.g. CRM) | Layout route renders the header + `UnderlineTabs` once and an `<Outlet />`; give it `handle: { transitionKey }` so tab switches do not re-animate the header. Child pages wrap their body in a section component that portals actions into the header (`CrmLayout`, `CrmPageHeader`, `CrmSection`) |
| Sub-pages of a record (detail tabs) | `UnderlineTabs` with `{ id, label, to }` items |
| List of records | `DataTable` with `TablePagination` (30 per page). Pass `count` for the title badge, `headerAside` for view tools, `filters` for a filter row, `footer` for a hook-driven pager, `mobileContent` for cards below `md`. Rows pad `px-4 py-3 sm:px-5` |
| Headline numbers | `StatsCards`: one card split into cells by hairlines. Same pattern by hand: `grid gap-px overflow-hidden rounded-xl border border-border bg-border` with `bg-card` cells |
| Any pill switch (view mode, period, tabs, small filters) | `SegmentedControl`: one rounded pill, active option filled with primary; sizes `sm` (inside cards and dialogs), `md` (default, page toolbars), `lg` (page-header filter bars such as `DateFilters`); `children` adds a control after a divider (how `DateFilters` adds Date range). Do not hand-roll pill buttons |
| Detail page | Top row: `BackLinkButton` left, period filter right. Profile card starts with `ProfileCardHeader` (eyebrow, title, actions on the right), then a hairline stat strip, then label / value rows |
| Work list + summary | Main column plus a side column that is `lg:sticky lg:top-6` (CRM → Today) |
| Filters | `TableFilters` / `MobileFilters` (sheet on mobile) + `TableSearchInput` |
| Long lists / board columns | `VirtualizedList` (`useMeasuredWindow`, `virtualWindow`) |
| Dialog or side panel with a form | `XFormDialog` (panel: `XFormSheet`) around `XForm`. It can't be closed while it saves: the form's `useMutation` has `mutationKey: SAVE_FORM`, and the dialog asks `useIsMutating`. A dialog that owns its `useMutation` uses `isPending` |
| Two fields next to each other in a form that can be narrow | `@container` with `@sm:` columns, so the width of the form decides (`PostDateTimePicker`) |
| Destructive action | `ConfirmationModal` (sign out: `SignOutConfirmationModal` + `useSignOutConfirm`) |
| Loading | `LoadingSkeleton` (phantom-ui) around the content (tables fill the screen via `skeletonRowCount`); `LoadingSpinner` / `DetailPageLoading` for buttons and route checks. A refetch keeps the current content on screen; a write shows a small spinner on the row or button it changes |
| Error | `ErrorBanner` + `showToast("error", …)`; both reword raw database and network errors (`constants/shared/friendlyErrors`). When a list fails to load, hide it (`error && rows.length === 0`) so it never says "No … yet". Option lists toast a failed load and retry on the next open (`usePickerOptions`). "Try again" loads the data again |
| Empty | Short sentence + primary action when the user can create one (`DataTable` `emptyAction`, shown only when nothing is filtered) |

## Card style

- Cards: `rounded-xl border border-border bg-card shadow-xs`. Card header bar: `border-b px-4 py-2.5 sm:px-5`, title `text-sm font-semibold`, optional count badge `rounded-full bg-muted px-2 py-0.5 text-xs`.
- Field labels in strips and detail cards: `text-[11px] font-medium tracking-wide text-muted-foreground uppercase`.
- Filter controls are compact: `h-8 rounded-lg text-xs` (`FILTER_TRIGGER_CLASS`; one choice → `FilterSelect` (shadcn Select), many → `FilterMenu` (checkbox popover); also `MonthSelector`, `DateRangePicker`). Filter selects carry a placeholder ("All clients"), not a label above. Less used filters go behind `TableFilters` `more` ("Filters · N" popover, sheet on mobile).
- Buttons use the standard shape (no `rounded-full` pills, no extra shadow); `size="sm"` inside cards and card headers.
- Active states use the primary colour sparingly: an underline (tabs), an inset bottom bar on a `bg-muted` cell (status strips), a flush rounded primary outline on hover for clickable strip cells (`STAT_CARD_HOVER_CLASS`: flush, with the strip's inner radius; a plain square ring gets clipped at the strip's rounded corners).

## Motion

- All values in `client/src/constants/layout/pageMotion.js` (`PAGE_MAIN_MOTION`, `SIDEBAR_MOTION`, `HEADER_MOTION`).
- Route transitions: `PageTransitionProvider` + `TransitionLink`. Section stagger: `PageContent`.
- No motion inside presentational components (e.g. stat cards).

## Layout

- Every portal page: sidebar + header (`SidebarLayout`, `Sidebar`). The sidebar collapses; **Compact sidebar** in Settings seeds the collapsed state.
- Mobile first. `LoadingSkeleton` wraps content only while loading. Everything works at 375 px. The CRM board uses a per-card stage picker on mobile and drag-and-drop on desktop.
- Spacing and type scale: Tailwind defaults. Do not add custom sizes for one screen.
