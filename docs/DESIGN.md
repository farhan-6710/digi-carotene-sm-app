# Design

Flat and dense, in the style of [ReUI](https://reui.io) (example: scout-recruiting.reui.io): neutral surfaces, thin borders, small text. Only the teal and the orange are raised. For both portals and the website.

## Colours and type

All colours are tokens in `client/src/index.css`, for light and dark. The logo teal is also `BRAND.color`, for places that can't read CSS. Never use a fixed colour, except for social platforms.

Colour follows 60-30-10. It stands on small things, never on large areas, and inside one card there is at most one brand colour beside the status colours:

| Share | Colour | For |
|-------|--------|-----|
| 60 % | neutral | page, cards, text, borders, fields, a row at rest |
| 30 % | `primary` (teal, the brand) | people, icons in headings, the light tint of a table header, counts beside a title, links, what is chosen or switched on, progress, saving |
| 10 % | `orange` (the accent) | the one main action of a page, New, unread notifications. Never a status |

Status colours always mean the same: `success` (green) done or better, `warning` (amber) waits for you or is due today, `destructive` (red) late, an error or delete, `info` (blue) information or planned.

- The icon of a card heading stands on a small tile, `bg-primary/10 text-primary`. Icons of facts are `text-primary`. A count beside a title is a `primary-light` badge, red only for what is late.
- The icon of a popup has the colour of its type: a question or a form teal, delete red, a warning amber, done green.
- Each of these is a fill (`bg-warning`) and, except `orange`, readable on a card as text (`text-warning`). On a light tint (`bg-warning/10`) small text is `text-warning-foreground`. `text-primary-foreground` is the white on teal.
- `chosen` is the light teal of a large chosen area, `accent` what is under the mouse, `muted` a quiet area, `bar` the header bar of a card and the button bar of a popup or sheet (in dark mode lighter than the panel), `input` the border of a field, `track` the empty part of a bar or a ring.
- Charts: `chart-1` (teal) is for the main numbers, `chart-2` (orange) for what they are compared with. `chart-3` and `chart-4` are only for a third and a fourth part. The logo has its own `logo-orange`.
- `primary` and `orange` are darker than in the logo, so that white text on them is readable. Text has a contrast of at least 4.5. Never show something by colour alone.
- The font is Ovo everywhere, Merriweather (`font-logo`) only for the name in the logo. Ovo has one weight, and the browser draws bold only from 600 on: emphasis is `font-semibold`, never `font-medium`. No capital letters for labels.

## What is chosen

Everything chosen is teal, so that a person finds it at once:

| What | Looks | Where |
|------|-------|-------|
| Something small | raised teal (`raised-primary`) with white text | `ViewSwitch`, `ChoiceButton`, the open link of the sidebar and of the CRM settings, page numbers, days |
| A row or another large area | light teal (`bg-chosen`), the text stays as it is | rows of a list, options of a select or a menu, the day of a calendar |
| The part of a page | a teal line | `PageTabs`, `AppBottomNav` |
| A number card | a teal border | `StatsCards` with `isActive` |
| A filter that is on | a teal border and light teal (`FILTER_ON_CLASS`), with an x above it that clears it | every box in `TableFilters`, and its Filter button |

Where one of a group is chosen, the teal slides to it with `SlidingTabIndicator`. There is no second animation for this.

## Sizes

- Titles: `page-title` 20 px, `section-title` 15 px, `big-number` 24 px. Text is `text-sm`, small text `text-xs`, nothing smaller.
- Controls are 32 px, in rows and toolbars 28 px. Set it with `size`, never with a height in `className`.
- Button variants: `primary` (the default, raised teal, for saving and the next step: it lifts on hover and sinks when pressed), `accent` (the same in orange, for the one main action of a page and for New), `secondary`, `outline`, `ghost`, `destructive` (soft red), `link`.
- Corners: `rounded-md` (8 px) for controls, `rounded-xl` (12 px) for cards and popups. Only people, dots, small counts and bars are round.
- A card is `card-surface`: flat, with a border. `shadow-floating` is only for menus, popups and sheets. They have a border too.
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
| One of a few small choices, such as a time | `ChoiceButton` |
| Search and filters | `TableFilters` with `TableSearchInput`, `FilterSelect`, `FilterMenu`, `MultiSelect` with `isFilter`; `PeriodPicker` |
| A list of records | `DataTable`. In a card `PagedList`, for very long ones `LongList` |
| A list that people put in order | `SortableList` with `useSaveOrder` |
| Headline numbers | `StatsCards` |
| A status | `StatusLabel`. How far a record is, on its own page: `StepsBar` |
| A small label in a colour | `reui/badge`: `success-light`, `success-outline`, and the same for each colour above and `neutral` |
| A card with a header bar above an inset panel | `SectionCard`, `DetailsCard`; else `reui/frame` |
| A person | `PersonName`, `PersonAvatar`: white initials on `raised-soft`, a calmer raised teal for what nobody presses |
| A chart | `ChartCard` with `DonutChart`, `HorizontalBarChart` or `ui/chart` |
| An add or edit form | `FormSheet` |
| A popup | `Modal` |
| A yes or no question | `ConfirmationModal`; before delete `DeleteConfirmationModal`, for several rows `BulkDeleteBar` |
| More actions | `MoreMenu` |
| Pick and upload files | `UploadButton` |
| Fields | `ui/input`, `ComboBox`, `MultiSelect`, `DatePicker`, `DateTimePicker`, `TagInput`, `PasswordInput` |
| Loading | `RowsSkeleton`, `BoardSkeleton`, `ChartSkeleton`, `DetailPageSkeleton`. `DataTable` and `StatsCards` have `isLoading` |
| Error, empty | `ErrorBanner`; `DetailPageProblem` when a detail page has no record; `Illustration` when a whole table or page is empty |

- **DataTable:** a row has one cell per column, in the same order. On a phone each row becomes a card by itself, so a cell never writes its column name. The title, the number of rows and `actions` stand in the header bar, the search and the filters in the `toolbar` below it, the range and the page numbers in the footer. All of them and the rows use `px-card`.
- **TableFilters:** the popup, on a phone a sheet, starts with "Filters", how many are on and "Clear all" (`onClear`). Each filter has its name above a box of one line, which shows only the value; a long value is cut and stands whole in its `title`. `FilterSelect`, `FilterMenu` and `MultiSelect` do this themselves, any other field goes into a `FilterField`. Alone in a toolbar, `FilterSelect` and `FilterMenu` have `hasNameInside`: "Status: Active".
- **StatusLabel:** with `steps` a ring that fills in teal, light teal for a step that waits for somebody, and a green check when all is done. Without them a badge: green when `isOn`, else neutral. `needsYou` turns both amber: only when the person looking has to act.
- **StepsBar:** the same language as circles: a check for what is behind, a dot for the step it is on.
- **StatsCards:** the label in the header bar with a quiet `note` such as the period, in the panel the number with a `valueNote` ("of 7 posted"), its `change`, a description and a `picture`. A card answers one question, and every coloured part has its word and its number beside it: `StatCardProgress` for how far something is, `StatCardDonut` for parts of a whole, `StatCardColumns` for a number per week with a caption, `StatCardRows` to compare a few groups. Green is done, teal upcoming, amber due today or to approve, red overdue.
- **ChartCard:** the title and `action` in the header bar, the chart in the panel.
- **SortableList:** only the handle moves a row, by mouse, finger or keyboard. It shows all rows. Switch it off while a filter hides rows.
- **An icon alone** shows its name on hover: give `Button` a `title` or `aria-label`.

### Forms

- The form component holds the values and the `useMutation`, and returns a `FormSheet`. Show it only while it is open, so that it starts fresh.
- The buttons stand in a bar at the bottom of the sheet.
- Wrap it in `AnimatePresence`, so that it slides out. The `dialog` of `PageLayout` does this already.
- Call `onClose` only in `onSuccess`. `FormSheet` asks before unsaved changes are lost; a page with a form uses `AskBeforeLeaving`.
- A label is one to three words, the same in form, table, filter and message. Explain in the placeholder or a hint.
- Enter saves, so every other button inside needs `type="button"`.
- Two fields next to each other use `@container`, so that the width of the form decides.

### Pages of one record

The first card says without scrolling what this is, how it is going and what to do now. Copy the task page.

1. `DetailHero`: the name, one line of `DetailFact` (who, until when), how far it is, and below the panel the next step with the one primary button (`DetailNextStep`).
2. `DetailColumns`: the work on the left, quiet facts on the right (`DetailsCard`).

- Progress is a `StepsBar`, or at most four `DetailNumbers`.
- Every fact stands once. An empty part is one low row (`SectionCard`), never a whole card.

## Layout

`AppLayout` is the frame of both portals. A page never draws its own navigation, except `PageTabs`.

- **`AppSidebar`:** links under small headings, no folding groups. Only what the person may open. A red number only for late work. Its top is as high as the header, so that their lines meet.
- **`AppHeader`:** search, New (`accent`), light or dark, notifications, account: the picture, and on a wide screen the name and the role, without a box. On a phone New is the orange circle of `AppBottomNav`.
- **`AppBottomNav`** on a phone: at most five, with New in the middle and Menu at the end. What floats stands above it.
- **Search** finds pages and records. A page that is not in the sidebar needs an entry in `constants/layout/teamSearchPages.js`.
- **A card of the Dashboard** is a `Frame`: in the header bar the icon, the title, the count, and a link on the right. In the panel rows with thin lines between them.
- `PageContent` sets the space between the parts of a page. A page never sets its own.
- What you click to change the view never moves. Every tab is visible, never behind sideways scrolling.
- Keep `env(safe-area-inset-bottom)` free in the bar and in sheets.

## Patterns

- **Lists that can grow have pages:** 30 rows, 10 in a group of tasks, 5 in a card of the Dashboard. Never "Show more".
- **Empty with a filter** says that nothing matches. Without one it says what to do next, with the button.
- **Words for a client** come from `clientStatusWords.js`: "Ask for a change" instead of "Reject".
- **A change** is said in words or with the number before: "32% worse", "14% from 102K".
- **An email to people outside the team** asks first and lists every address.

## Motion

- `FadeIn` goes around a whole card or section, once. Shared cards and tables have it already. `FadeInOnChange` goes around what a tab shows, `FadeInOnce` around parts that replace a skeleton.
- Rows, fields, sheets, skeletons and errors stand still. Typing, filtering and reloading move nothing.
- With reduced motion nothing moves. An animation in JavaScript asks `REDUCED_MOTION_QUERY`.
