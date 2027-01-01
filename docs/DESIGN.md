# Design

Flat and dense, in the style of [ReUI](https://reui.io) (example: scout-recruiting.reui.io): neutral surfaces, thin borders, small text. For both portals and the website.

## Colours and type

All colours are tokens in `client/src/index.css`, for light and dark. The logo teal is also `BRAND.color`, for places that can't read CSS. Never use a fixed colour, except for social platforms.

Surfaces and text are neutral greys. Colour stands only where it means something:

| Colour | Means |
|--------|-------|
| `primary` (teal) | the main action, what is chosen, progress, links |
| `success` (green) | done, or better than before |
| `warning` (amber) | waits for the person looking, or soon due |
| `info` (blue) | information, or planned |
| `destructive` (red) | late, an error, delete |
| neutral | everything else |

- Each of these is a fill (`bg-warning`) and readable on a card as text (`text-warning`). On a light tint (`bg-warning/10`) small text is `text-warning-foreground`. `text-primary-foreground` is the white on a teal button.
- `secondary` is a chosen item, `accent` what is under the mouse, `muted` a quiet area, `input` the border of a field, `track` the empty part of a bar.
- `chart-1` is for the main numbers, `chart-2` (orange) for what they are compared with. Else orange is only in the logo (`logo-orange`).
- `primary` is one step darker than the logo, so that white text on it is readable. Text has a contrast of at least 4.5. Never show something by colour alone.
- The portals use Inter. The public website uses Ovo (`font-website` on `PublicLayout`). Merriweather (`font-logo`) only for the name in the logo. No capital letters for labels.

## Sizes

- Titles: `page-title` 20 px, `section-title` 15 px, `big-number` 24 px. Text is `text-sm`, small text `text-xs`, nothing smaller.
- Controls are 32 px, in rows, toolbars and filters 28 px. Set it with `size`, never with a height in `className`.
- Button variants: `primary` (the default, once per page), `secondary`, `outline`, `ghost`, `destructive` (soft red), `link`.
- Corners: `rounded-md` (8 px) for controls, `rounded-xl` (12 px) for cards and popups. Only people, dots, small counts and bars are round.
- A card is `card-surface`: flat, with a border. The only shadow is `shadow-floating`, for menus, popups and sheets. They have a border too.
- A finger needs 44 px: small controls get `touch-area`.
- Everything works from 330 px. Only week views and number tables scroll sideways, inside their card.

Three named spaces, for every padding and gap (`p-card`, `px-card`, `gap-section`, `space-y-section`, `gap-controls`):

| Space | For |
|-------|-----|
| `card`, 16 px | inside a card |
| `section`, 16 px | between the cards and parts of a page |
| `controls`, 8 px | between the buttons of a toolbar |

## Logo and pictures

- `client/brand/logo-source.png` is the source. When the logo changes, make every file again that `client/brand_manifest.js` names under `logo` and `seo.image`. In the app take the path from `BRAND.logo`.
- **Our** logo stands on the website, the sign-in page and in the sidebar of every organisation. **The organisation's** stands on shared pages and in the client report (`OrganisationLogo`). Without one, the first letter of its name replaces it.
- Pictures for empty and error screens: `public/illustrations/`, 272 × 272 px WebP, transparent.

## Page, sheet or popup

| Use | For |
|-----|-----|
| **Page** | a place you may link to: a client, a task |
| **Sheet** | work on one record without losing the list: add and edit forms, history. From the right, full screen on a phone |
| **Popup** | one short decision with at most three fields: delete, a reason |

- A sheet never opens another sheet.
- Delete stands beside Edit, never inside the form. "More" is only there for two or more actions.

## Parts

shadcn parts are in `components/ui/`, ReUI parts in `components/reui/`, our own in `components/shared/`. Each file explains its props. Icons: `lucide-react`.

**Add a ReUI part:** open `https://reui.io/r/styles/radix-nova/{name}.json` (the plain address gives Base UI versions), copy the code as plain JavaScript into `components/reui/`, import `cn` from `@/lib/utils`, and delete the variants we do not use. `bunx shadcn add @reui/{name}` may overwrite files in `components/ui/`: say no. Shadows such as `shadow-xs` do not exist here.

| Need | Use |
|------|-----|
| The top of a page | `PageLayout`, or `PageHeader` with `PageContent` |
| Parts of a page with their own address | `PageTabs` |
| Another view of the same data | `ViewSwitch` |
| Search and filters | `TableFilters` with `TableSearchInput`, `FilterSelect`, `FilterMenu`; `PeriodPicker` |
| A list of records | `DataTable`. In a card `PagedList`, for very long ones `LongList` |
| A list that people put in order | `SortableList` with `useSaveOrder` |
| Headline numbers | `StatsCards` |
| A status | `StatusLabel` |
| A small label in a colour | `reui/badge`: `success-light`, `success-outline`, and the same for each colour above and `neutral` |
| A card with a header bar above an inset panel | `reui/frame` |
| A person | `PersonName`, `PersonAvatar` |
| A chart | `ChartCard` with `DonutChart`, `HorizontalBarChart` or `ui/chart` |
| An add or edit form | `FormSheet` |
| A question before delete | `ConfirmDialog`; `BulkDeleteBar` for several rows |
| More actions | `MoreMenu` |
| Pick and upload files | `UploadButton` |
| Fields | `ui/input`, `ComboBox`, `MultiSelect`, `DatePicker`, `TagInput`, `PasswordInput` |
| Loading | `RowsSkeleton`, `BoardSkeleton`, `ChartSkeleton`, `DetailPageSkeleton`. `DataTable` and `StatsCards` have `isLoading` |
| Error, empty | `ErrorBanner`; `DetailPageProblem` when a detail page has no record; `Illustration` when a whole table or page is empty |

- **DataTable:** a row has one cell per column, in the same order. On a phone each row becomes a card by itself, so a cell never writes its column name.
- **StatusLabel:** a bar cut into blocks when there are steps, else a dot. `needsYou` turns it amber: only when the person looking has to act.
- **SortableList:** only the handle moves a row, by mouse, finger or keyboard. It shows all rows. Switch it off while a filter hides rows.
- **An icon alone** shows its name on hover: give `Button` a `title` or `aria-label`.

### Forms

- The form component holds the values and the `useMutation`, and returns a `FormSheet`. Show it only while it is open, so that it starts fresh.
- Wrap it in `AnimatePresence`, so that it slides out. The `dialog` of `PageLayout` does this already.
- Call `onClose` only in `onSuccess`. `FormSheet` asks before unsaved changes are lost; a page with a form uses `AskBeforeLeaving`.
- A label is one to three words, the same in form, table, filter and message. Explain in the placeholder or a hint.
- Enter saves, so every other button inside needs `type="button"`.
- Two fields next to each other use `@container`, so that the width of the form decides.

### Pages of one record

The first card says without scrolling what this is, how it is going and what to do now. Copy the task page.

1. `DetailHero`: the name, one line of `DetailFact` (who, until when), how far it is, and the next step with the one primary button (`DetailNextStep`).
2. `DetailColumns`: the work on the left, quiet facts on the right (`DetailsCard`).

- Progress is a `StepsBar`, or at most four `DetailNumbers`.
- Every fact stands once. An empty part is one low row (`SectionCard`), never a whole card.

## Layout

`AppLayout` is the frame of both portals. A page never draws its own navigation, except `PageTabs`.

- **`AppSidebar`:** links under small headings, no folding groups. Only what the person may open. A red number only for late work.
- **`AppHeader`:** search, New, light or dark, notifications, account.
- **`AppBottomNav`** on a phone: at most five, with New in the middle and Menu at the end. What floats stands above it.
- **Search** finds pages and records. A page that is not in the sidebar needs an entry in `constants/layout/teamSearchPages.js`.
- What you click to change the view never moves. Every tab is visible, never behind sideways scrolling.
- Keep `env(safe-area-inset-bottom)` free in the bar and in sheets.

## Patterns

- **Lists that can grow have pages:** 30 rows, 10 in a group of tasks, 5 in a card of the Dashboard. Never "Show more".
- **Empty with a filter** says that nothing matches. Without one it says what to do next, with the button.
- **Words for a client** come from `clientStatusWords.js`: "Ask for a change" instead of "Reject".
- **A change** is said in words or with the number before: "32% worse", "14% from 102K".
- **An email to people outside the team** asks first and lists every address.

## Motion

- `FadeIn` goes around a whole card or section, once. Shared cards and tables have it already. `FadeInOnChange` goes around what a tab shows, `FadeInOnce` around parts that replace a skeleton. `SlidingTabIndicator` moves the mark of the chosen item.
- Rows, fields, sheets, skeletons and errors stand still. Typing, filtering and reloading move nothing.
- With reduced motion nothing moves. An animation in JavaScript asks `REDUCED_MOTION_QUERY`.
