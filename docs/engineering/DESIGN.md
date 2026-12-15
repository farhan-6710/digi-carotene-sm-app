# Design

Visual and UX system for both portals. Code structure lives in [ARCHITECTURE.md](./ARCHITECTURE.md); mandatory UI rules in [RULES.md §8](./RULES.md#8-ui-and-ux).

## Brand source

Brand **copy** (name, SEO, contact, portal labels, assistant name) lives in root `brandManifest.json`, read through `BRAND`. **Visual** tokens live in `src/index.css` (light `:root` and `.dark`): change colours, fonts and radius there only. Never hard-code hex values in components.

| Token | Value / use |
|-------|-------------|
| `--primary` | `#028595` (Digi Carotene teal). Buttons, links, active nav. |
| `--chart-1…5` | `#028595`, `#1ba4b5`, `#e25505`, `#69c8d4`, `#0f5c67`. Recharts series in this order. |
| `--status-*` | Post / task status colours (`editing`, `sent-for-approval`, `changes-suggested`, `approved`, `scheduled`, `posted`, `missed`, `done`, `muted`). |
| `--font-sans`, `--font-serif` | `Ovo` (Google Fonts). |
| `--font-mono` | `Fira Code`, falls back to system mono (not loaded). |
| `--radius` | `0.5rem`. |

Theme: light and dark. `ThemeProvider` (`src/shared/providers/ThemeProvider.tsx`, hook `useTheme` in `themeContext.ts`) toggles `.dark`; the choice is stored in `localStorage`.

## Components

- Primitives: shadcn (`radix-nova` style, neutral base, CSS variables) in `src/shared/ui/`. Add new ones with the shadcn CLI; keep them unmodified where possible. `shared/ui/` holds shadcn files only.
- App building blocks in `src/shared/components/`: `PageHeader`, `PageShell`, `PageContent`, `StatsCards`, `DirectoryTable` + `DirectoryPagination`, `UnderlineTabs`, `SegmentedControl`, `ProfileCardHeader`, `BackLinkButton`, `Listing*` filters, `DatePicker`, `DateRangePicker`, `ErrorBanner`, `LoadingSpinner`, `DetailPageLoading`, `VirtualizedList`, `ConfirmationModal`, `SignOutConfirmationModal`.
- Form controls in `src/shared/components/`: `ComboBox`, `MultiSelect`, `MonthSelector`, `PasswordInput`, `PostStatusFilter`, `TagInput`.
- Icons: `lucide-react` only.
- Charts: Recharts through shadcn `chart.tsx`.
- Toasts: `sonner` through `showToast`.

## Patterns

| Need | Use |
|------|-----|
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
| Loading | phantom-ui skeletons for content (tables fill the screen via `skeletonRowCount`); `LoadingSpinner` / `DetailPageLoading` for buttons and route checks |
| Error | `ErrorBanner` + `showToast("error", …)` |
| Empty | Short sentence + primary action when the user can create one |

## Card style

- Cards: `rounded-xl border border-border bg-card shadow-xs`. Card header bar: `border-b px-4 py-2.5 sm:px-5`, title `text-sm font-semibold`, optional count badge `rounded-full bg-muted px-2 py-0.5 text-xs`.
- Field labels in strips and detail cards: `text-[11px] font-medium tracking-wide text-muted-foreground uppercase`.
- Filter controls are compact: `h-8 rounded-lg text-xs` (`FILTER_TRIGGER_CLASS`; one choice → `FilterSelect` (shadcn Select), many → `FilterMenu` (checkbox popover); also `MonthSelector`, `DateRangePicker`). Filter selects carry a placeholder ("All clients"), not a label above. Less used filters go behind `ListingFiltersChrome` `more` ("Filters · N" popover, sheet on mobile).
- Buttons use the standard shape (no `rounded-full` pills, no extra shadow); `size="sm"` inside cards and card headers.
- Active states use the primary colour sparingly: an underline (tabs), an inset bottom bar on a `bg-muted` cell (status strips), a flush rounded primary outline on hover for clickable strip cells (`STRIP_CELL_HOVER_CLASS`: flush, with the strip's inner radius; a plain square ring gets clipped at the strip's rounded corners).

## Motion

- All values in `src/shared/constants/pageMotion.ts` (`MOTION_EASE`, `PAGE_MAIN_MOTION`, shell motions).
- Route transitions: `PageTransitionProvider` + `TransitionLink`. Section stagger: `PageContent`.
- No motion inside presentational components (e.g. stat cards).

## Layout

- Shell: sidebar + header (`AppShellLayout`, `ShellSidebar`). The sidebar collapses; **Compact sidebar** in Settings seeds the collapsed state.
- Mobile first. Everything works at 375 px. The CRM board uses a per-card stage picker on mobile and drag-and-drop on desktop.
- Spacing and type scale: Tailwind defaults. Do not add custom sizes for one screen.
