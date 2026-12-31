# Design

For every screen of both portals and the website: calm and clean, small text, soft corners, a lot of quiet space.

## Colours and type

All colours are tokens in `client/src/index.css`, for light and dark. The logo teal is also `BRAND.color`, for places that can't read CSS. Never use a fixed colour, except for social platforms.

| Token | Use |
|-------|-----|
| `primary` (teal) | actions, progress, what is chosen, focus ring |
| `accent` (orange) | the one main action of a page, New |
| `attention` with `-text`, `-soft`, `-line` | what waits for the person looking |
| `destructive` (red) | late, errors, delete |
| `status-done` (green) | done, or better than before |
| `secondary` with `secondary-foreground` | a chosen or hovered row |
| `background`, `card`, `popover`, `muted`, `border`, `track` | surfaces, lines, the empty part of a bar |
| `chart-1`, `chart-2` | the main numbers, and what they are compared with |

- About 60% surfaces and text, 30% teal, 10% orange.
- `primary` is one step darker than the logo, so that white text on it is readable. Text has a contrast of at least 4.5.
- Never show something by colour alone.
- One font, Ovo. Merriweather (`font-logo`) only for the name in the logo. No capital letters for labels.

## Sizes

- Utilities for titles: `page-title`, `section-title`, `big-number`. Text is `text-sm`, small text `text-xs`, nothing smaller.
- Controls are 36 px, in rows, toolbars and filters 31 px. Set it with `size`, never with a height in `className`.
- Button variants: `accent` (once per page), `primary` (the default), `outline`, `ghost`, `destructive`, `destructive-outline`, `link`.
- Corners: `rounded-md` for controls, `rounded-xl` for cards. Only people are round.
- Raised cards, buttons and popups come from `styles/raised.css`. Never write another shadow.
- A finger needs 44 px: small controls get `touch-area`.
- `--spacing` in `index.css` makes the whole app tighter or wider.
- Everything works from 330 px. Only week views and number tables scroll sideways, inside their card.

## Logo and pictures

- `client/brand/logo-source.png` is the source. When the logo changes, make every file again that `client/brand_manifest.js` names under `logo` and `seo.image`.
- In the app take the path from `BRAND.logo`.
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

shadcn parts are in `components/ui/`, our own in `components/shared/`. The props are explained above each component. Icons: `lucide-react`.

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
| A person | `PersonName`, `PersonAvatar` |
| A chart | `ChartCard` with `DonutChart`, `HorizontalBarChart` or `ui/chart` |
| An add or edit form | `FormSheet` |
| A question before delete | `ConfirmDialog`; `BulkDeleteBar` for several rows |
| More actions | `MoreMenu` |
| Pick and upload files | `UploadButton` |
| Fields | `ui/input`, `ComboBox`, `MultiSelect`, `DatePicker`, `TagInput`, `PasswordInput` |
| Loading | `RowsSkeleton`, `BoardSkeleton`, `ChartSkeleton`, `DetailPageSkeleton`. `DataTable` and `StatsCards` have `isLoading` |
| Error, empty | `ErrorBanner`; `Illustration` when a whole table or page is empty |

- **DataTable:** a row has one cell per column, in the same order. On a phone each row becomes a card by itself, so a cell never writes its column name.
- **StatusLabel:** a bar cut into blocks when there are steps, else a dot. `needsYou` turns it orange: only when the person looking has to act.
- **SortableList:** only the handle moves a row, by mouse, finger or keyboard. It shows all rows. Switch it off while a filter hides rows.
- **An icon alone** shows its name on hover: give `Button` a `title` or `aria-label`.

### Forms

- The form component holds the values and the `useMutation`, and returns a `FormSheet`. Show it only while it is open, so that it starts fresh.
- Wrap it in `AnimatePresence`, so that it slides out. The `dialog` of `PageLayout` does this already.
- Call `onClose` only in `onSuccess`. `FormSheet` asks before unsaved changes are lost; a page with a form uses `AskBeforeLeaving`.
- A label is one to three words, the same in form, table, filter and message. Explain in the placeholder or a hint.
- Enter saves, so every other button inside needs `type="button"`.

### Pages of one record

The first card answers three questions without scrolling: what is this, how is it going, what do I do now? Copy the task page.

1. `DetailHero`: the name, one line of `DetailFact` (who, until when), how far it is, and the next step with the one orange button (`DetailNextStep`).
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
- **Empty with a filter** says that nothing matches. Empty without one says what to do next, with the button.
- **Words for a client** come from `clientStatusWords.js`: "Ask for a change" instead of "Reject".
- **A change** is said in words or with the number before: "32% worse", "14% from 102K".
- **An email to people outside the team** asks first and lists every address.
- Two fields next to each other use `@container`, so that the width of the form decides.

## Motion

- `FadeIn` goes around a whole card or section, once. Shared cards and tables have it already.
- `FadeInOnChange` goes around what a tab shows. `FadeInOnce` around parts that replace a skeleton.
- `SlidingTabIndicator` moves the mark of the chosen item.
- Rows, fields, sheets, skeletons and errors stand still. Typing, filtering and reloading move nothing.
- With reduced motion nothing moves. An animation in JavaScript asks `REDUCED_MOTION_QUERY`.
