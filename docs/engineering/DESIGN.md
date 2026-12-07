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
- App building blocks in `src/shared/components/`: `PageHeader`, `PageShell`, `PageContent`, `StatsCards`, `DirectoryTable` + `DirectoryPagination`, `Listing*` filters, `DatePicker`, `DateRangePicker`, `ErrorBanner`, `LoadingSpinner`, `DetailPageLoading`, `VirtualizedList`, `ConfirmationModal`, `SignOutConfirmationModal`.
- Form controls in `src/shared/components/`: `ComboBox`, `MultiSelect`, `MonthSelector`, `PasswordInput`, `PostStatusFilter`, `TagInput`.
- Icons: `lucide-react` only.
- Charts: Recharts through shadcn `chart.tsx`.
- Toasts: `sonner` through `showToast`.

## Patterns

| Need | Use |
|------|-----|
| Page title + actions | `PageHeader` |
| List of records | `DirectoryTable` with `DirectoryPagination` (30 per page) |
| Filters | `ListingFiltersChrome` / `ListingFiltersSheet` (sheet on mobile) + `ListingSearchInput` |
| Long lists / board columns | `VirtualizedList` (`useMeasuredWindow`, `virtualWindow`) |
| Destructive action | `ConfirmationModal` (sign out: `SignOutConfirmationModal` + `useSignOutConfirm`) |
| Loading | `LoadingSpinner` / `DetailPageLoading` |
| Error | `ErrorBanner` + `showToast("error", …)` |
| Empty | Short sentence + primary action when the user can create one |

## Motion

- All values in `src/shared/constants/pageMotion.ts` (`MOTION_EASE`, `PAGE_MAIN_MOTION`, shell motions).
- Route transitions: `PageTransitionProvider` + `TransitionLink`. Section stagger: `PageContent`.
- No motion inside presentational components (e.g. stat cards).

## Layout

- Shell: sidebar + header (`AppShellLayout`, `ShellSidebar`). The sidebar collapses; **Compact sidebar** in Settings seeds the collapsed state.
- Mobile first. Everything works at 375 px. The CRM board uses a per-card stage picker on mobile and drag-and-drop on desktop.
- Spacing and type scale: Tailwind defaults. Do not add custom sizes for one screen.
