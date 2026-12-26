# Design

The rules for every screen of both portals and the website. Code structure: [ARCHITECTURE.md](./ARCHITECTURE.md). Code rules: [RULES.md](./RULES.md#ui).

## Direction: calm and clean

Small text, soft corners and a lot of quiet space. The cut lines of the logo come back in the progress bars.

- **Type:** one font, Ovo, a little bolder for titles and big numbers. Nothing is larger than it must be. No capital letters for labels.
- **The cut bar:** progress is a bar cut into blocks (`StatusLabel`, and `CutProgressBar` over the full width while numbers load). The status is always written next to it.
- **60, 30, 10:** about 60% of a page is surfaces and text, 30% teal (`primary`), 10% orange (`accent`).
- **Teal** is for actions, progress and what is chosen. **Orange** is for the most important button (`variant="accent"`: New in the header and the phone bar, and the one main action of a page, such as Add task, Add post or Log on a lead) and for what waits for you. Never for icons of a list or a card, except the number cards. **Red** is for late, errors and delete, as text or a number.
- **Full colours, no tints,** for the open link in the sidebar and the initials of a person.
- **A little above the page**, as in DayFlow: cards have a soft shadow and a thin edge, which catches the light in dark mode only (on a white card it would be a dark line), the chosen item of a switch or menu is a raised pill (in a switch it slides in a flat `bg-card` row with a thin border), buttons are shaded, rise by 1 px on hover and sink when pressed. What floats has the largest shadow. All of it is in `styles/raised.css`; never write another shadow. Only people are round.
- **Smooth moves:** what changes its size uses `ease-smooth` for 500 ms, such as the sidebar. Its icons stay in their place, and only the names fade. The background or line of the chosen item slides to the next one with `SlidingTabIndicator`: in the sidebar, tabs, switches, the phone bar, the days of the calendar, page numbers and every other place where one item stays chosen. A new row of choices uses `PageTabs`, `ViewSwitch` or this part. A bar that stays in place while a click scrolls the page is `fixed` with `layoutScroll`, as in `PublicHeader`, or the mark flies in from down the page.
- **A button with only an icon** shows its name on hover and on keyboard focus. `Button` does it for every icon size, with its `title` or else its `aria-label`. An icon that is no `Button` goes into `ButtonTooltip`.

## Logo

The source of truth is `client/brand/logo-source.png`. Every other file is made from it: when the logo changes, replace the source, then make all of these again. Paths are inside `client/`.

| File | Use |
|------|-----|
| `brand/logo-source.png` | the full logo, symbol above name. Not part of the website |
| `brand/illustrations/` | the two complete sheets the pictures were cut from, as backup and as the style reference for new ones. Not part of the website |
| `public/brand/logo-horizontal.png` | website header and footer |
| `public/brand/logo-mark.png` | the symbol alone: sidebar, header on a phone |
| `public/favicon.ico` | browser tab |
| `public/icons/apple-touch-icon.png` | iPhone and iPad home screen |
| `public/illustrations/` | the 24 pictures of empty, waiting and error screens, one file each, see [Empty](#patterns). 272 × 272 px WebP, transparent, for light and dark |
| `src-tauri/icons/` | the desktop app. Tauri expects exactly these names |

In the sidebar the name next to the symbol is text: Merriweather (`font-logo`), in `primary` and `attention`. This is the only other font. The logos are transparent and work in light and dark. In the app, take the path from `BRAND.logo`, never write it by hand.

## Tokens

They are in `client/src/index.css`, for light and dark. The exact logo teal is also in `index.html` (the browser bar on a phone) and `reportPdfStyles.js` (the PDF), which can't read the tokens. Components never use a fixed colour, such as `amber-500` or a hex value. The only exception is the colours of the social platforms.

| Token | Use |
|-------|-----|
| `primary` | the brand teal: filled buttons and icons, the active choice, bars, lines, focus ring. One step darker than the logo, so that its white text is readable, in light and in dark mode |
| `primary-text`, `destructive-text` | teal and red text, such as links. You write `text-primary` and `text-destructive`; in dark mode they are lighter than the buttons |
| `secondary` | the light teal behind a chosen or hovered row. Use it with `secondary-foreground`, not `primary` text on a tint |
| `accent`, `accent-foreground` | the orange of the most important button, and the text on it. White text and one step darker than the logo, in light and in dark mode |
| `attention`, `attention-text`, `attention-soft`, `attention-line` | the orange of what waits for the person looking: block or dot, text, background, edge |
| `destructive` | late, errors, delete |
| `background`, `card`, `popover`, `muted` | the page, cards, what floats, quiet areas |
| `foreground`, `muted-foreground` | text, secondary text |
| `border`, `track` | lines and the edge of every field, dropdown and outline button, the empty part of a bar |
| `status-done` | green: done, or better than before |
| `chart-1`, `chart-2` | the two colours of every chart: teal for the main numbers, orange for the second line, such as another month, the conversions or a benchmark |

- Text has a contrast of at least 4.5 on its background. Never show something by colour alone.
- Theme: `ThemeProvider` switches `.dark` and remembers the choice.
- In dark mode the surfaces are neutral grey, with the same values as DayFlow (`shared/brand/theme.css` there). Teal is only for actions, progress and what is chosen.

## Sizes

| What | Size |
|------|------|
| Page title, section title, headline number | `page-title`, `section-title`, `big-number` |
| Normal text, small text | `text-sm` (14 px), `text-xs` (12 px). Nothing is smaller |
| Button, Input, Select, ComboBox, DatePicker | 36 px (`h-10`) |
| The same inside rows, toolbars and filters | 31 px: `size="sm"`, for an icon `size="icon-sm"` |
| Corners | 10 px for controls (`rounded-md`), 16 px for cards (`rounded-xl`), round for people |
| Raised parts (`styles/raised.css`) | `raised-card`, `raised-button` with `raised-button-quiet` or `raised-pill` (the chosen item of a switch), `raised-icon` for everything small that is filled with teal, orange or red and is not a button (icon box, number on a link, initials, chosen day), and `raised-popup`. Set the colour with `[--face:var(--…)]`, not with `bg-…` |
| Shadow | `shadow-card` is part of `raised-card`; `shadow-floating` for what floats |

- Heights, widths and gaps are steps of `--spacing` (3.6 px) in `index.css`. To make the whole app tighter or wider, change that one value.
- Button variants: `accent` (orange, once per page), `primary` (teal, the default: save, approve, add inside a card), `outline` (quiet, everything else), `ghost`, `destructive`, `destructive-outline`, `link`.
- Buttons: 36 px for the actions of a page, `size="sm"` (31 px) in rows and toolbars, `variant="link" size="inline"` for a link in a text or above a field. `Input`, `FilterSelect`, `TableFilters` and `PeriodPicker` have a `size` too; `ViewSwitch` is always 36 px, so what stands next to it gets `size="default"`; `PeriodPicker` gets `size="default"` in the header of a page. Controls next to each other are equally high. Never set a height or padding with `className`.
- The focus ring is for the keyboard. A menu, picker or dialog closed with a click leaves no ring on its button (`skipFocusAfterClick`, already in the parts of `ui/`).
- Buttons of a row, a note or an entry are always visible, never only on hover.
- A finger needs 44 px. Small controls such as the check box get it with `touch-area`.
- A card is `raised-card`, with `px-4` inside on a phone and `px-5` on a computer. So is a column of a board. A box inside a card, such as a note or a post of the chosen day, is `border bg-background`. `muted` is only for small things (a label, hover) and, at 30%, for the heading of a table or group, never for a large area.
- Numbers have the same width everywhere, so columns line up.
- Mobile first: everything works at 375 px without scrolling sideways. Only week views and number tables scroll, inside their own card.

## Page, sheet or popup

| Use | For | Examples |
|-----|-----|----------|
| **Page** | a place you go to and may link to | a client, a task, adding several posts |
| **Sheet** | work on one record without losing the list. From the right, full screen on a phone | task details, add and edit forms, history, filters on a phone |
| **Popup** | one short decision | delete, reason for a lost lead, reschedule |

- A sheet never opens another sheet. A popup never holds a form with more than three fields.
- Delete is in the "More" menu of a record, never inside its edit form.
- Unsaved changes are never lost without a question: before the sheet closes, before another page opens and before the tab closes. `FormSheet` does this. A page with a form uses `AskBeforeLeaving`.
- Older forms still open in a popup. Build new ones, and every form you touch, with `FormSheet`.

## Components

Basic parts (shadcn) are in `client/src/components/ui/`, with only the parts we use. Our own shared parts are in `client/src/components/shared/`. A part that one area uses lives in the folder of that area. Icons: `lucide-react`. Toasts: `showToast`.

**Top of a page**

| Component | When |
|-----------|------|
| `PageHeader` | once on every page, mostly through `PageLayout`. It is the only main heading. `heading`, `actions` beside it (buttons, an input, a `PeriodPicker`), `description` below it in one short sentence, then `tabs`. The descriptions of the tabs of one page fit on one line of a phone, or all take the same number of lines, so the tabs do not move. Every page has a description, except the page of one record. `back={{ to, label }}` on a page below another. `oneSmallAction` keeps an action that is only an icon on a phone beside a long title |
| `SectionHeading` | the title of a part of the page that is not a card |
| `PageTabs` | parts of a page that have their own address. `items: { id, label, to, icon }` |
| `ViewSwitch` | another view of the same data, or one of a few choices. `items: { id, label, icon, count, disabled }` |
| `BackLink` | only where a page has no `PageHeader`, such as a task |

**Choose what is shown**

| Component | When |
|-----------|------|
| `TableFilters` | above every list. `search` stays visible, the `children` open with the Filter button. `activeCount` is the number of set filters, without the search |
| `TableSearchInput` | the search in it |
| `FilterSelect`, `FilterMenu` | one filter with one choice, or with several. The button says "Status: Active", so it needs no label |
| `PeriodPicker` | every period. With `usePeriod()` pass `{...periodProps}`. Hide a part with `presets={[]}`, `hasMonths={false}` or `hasDates={false}` |

**Show data**

| Component | When |
|-----------|------|
| `DataTable` | every list of records. Details below |
| `StatsCards` | the headline numbers of a page, one card each, laid out as in DayFlow: `cards: { id, icon, label, value, description, href }`. Up to five in one row, six in two rows of three, more in rows of four. A card with `href` can filter a list: `isActive` marks the chosen one. The icon is flat in a soft circle, so it does not look like a button. The line at the top and the icon are teal and orange in turns, on every page (`STAT_CARD_COLORS`, also for the cards of Learning). `change: { text, isGood, direction }` stands before the description, green for better and red for worse, with an arrow for a percentage |
| `PagedList` | a list in a card or a sheet, with page numbers when it needs them: `rows`, `renderRow`, `resetKey` (a change opens page 1), `pageSize`, `as="ol"`. Where it does not fit: `useTablePagination` with `TablePagination` |
| `StatusLabel` | every status. Details below |
| `PersonAvatar` | a person: the picture, or the initials when it is missing or cannot load |
| `ChartCard` with `DonutChart`, `HorizontalBarChart` or `ui/chart` | charts, in `chart-1` and `chart-2` only. Bars with their name beside them are all teal. Red only for lost leads |
| `SocialProfileLinks`, `EmptyCell` | links to social profiles, "—" in an empty cell |
| `VirtualizedList` | very long lists and board columns |

**Forms and questions**

| Component | When |
|-----------|------|
| `FormSheet` | add and edit forms. Details below |
| `ConfirmDialog` | before every delete and other steps that cannot be undone. `BulkDeleteBar` for several rows |
| `ComboBox`, `MultiSelect`, `DatePicker`, `TagInput`, `PasswordInput`, `ActiveStatusSwitchField` | fields. Text fields use `ui/input`, a text area uses `formFieldClassName` |

**Loading and errors:** `LoadingSkeleton`, `RowsSkeleton`, `BoardSkeleton`, `ChartSkeleton`, `DetailPageSkeleton`, `FullPageSpinner`, `LoadingSpinner`, `ErrorBanner`.

### DataTable

- A row is one `grid` element with one cell for every column, in the same order, and `px-4 py-3 sm:px-5`. Use `DataTableRow` when the row opens a page.
- On a phone each row becomes a card by itself: check box, name and buttons on the first line, the other columns below with their names. So a cell never writes its own column name, and a pill stands inside a cell, it is not the cell. `mobileContent` replaces the cards when a list needs something special.
- The column of the buttons is called "Actions" or has an empty label.
- `actions` holds the filters and buttons next to the title, `count` the number of rows. 30 rows on a page, unless `paginated={false}`.
- `contentMinWidthPx` is for tables with many columns: they scroll sideways on a computer.
- `RowEditButton` is for tables whose rows open no page.

### StatusLabel

- With steps: `<StatusLabel label={statusLabels[post.status]} {...POST_STEPS[post.status]} needsYou={…} />`. The steps are in `POST_STEPS` and `TASK_STEPS`, in the constants of their areas. The blocks of a lead show its win chance from the CRM settings, 20% for each block (`getLeadBlocks`).
- Without steps it is a dot: `<StatusLabel label="Active" isOn />`.
- `needsYou` makes the next block orange. Pass it only when the person looking has to act.
- Task lists use `TaskStatusLabel` and `TaskPriorityText`; only High stands out.
- The posts calendar (`posts-calendar/`) works as in DayFlow: arrows, title and the switch Month, Week, Day, with the chosen day beside it, below it on a small screen. A post is a dot (month) or a block (week, day) in the colour of its status, with a legend, because the bar does not fit there. `POST_COLORS` (`postColor.js`) is used in the reports too: orange still needs work, teal is ready and strongest when posted, red is late.
- On a phone the title of a page and its actions share one row. Only the main action keeps its text; Filter, Edit, Share and More show their icon (`sr-only sm:not-sr-only` around the text). A Filter without a search stands next to the title of its table.

### Pages of one record

A person opens such a page with three questions: what is this, how is it going, and what do I do now? The first card answers all three without scrolling. The task page (`TaskView`) is the example to copy.

1. **The top card, `RecordHero`:** where it belongs (`eyebrow`), the name, one line of `RecordFact` (who, until when), then how far it is, and as its last row the next step with the one orange button. Edit is a white button, Share stands beside it, and Delete is in "More". On a phone they are icons.
2. **Two columns, `RecordColumns`:** the work on the left, first what has to be done, then the talk about it. The quiet facts on the right (`side`), on a phone below the work.

| Part | Use |
|------|-----|
| `RecordHero` | once, instead of `PageHeader`. `picture`: `PersonAvatar` for a person or client, `RecordPicture` for the rest. `needsYou` makes the next step orange |
| `StepsBar` | how far it is, when it goes through steps with names: a task, a post, a deal |
| `RecordNumbers` | how it is doing, when it has no steps: a client, a project. At most four, in the top card. No `StatsCards` on these pages, except as filters of the list below them |
| `SectionCard` | one part of the work. Without `children` it is one low row: an empty part never takes a whole card or a picture |
| `DetailsCard` | the facts on the right: label on the left, value beside it |
| `PersonName` | every person in a fact: picture and name |
| `ContactButtons` | how to reach a lead, client or team member, inside the top card |

- Every fact stands once. What is in the top card is not repeated in the details.
- Leave out what is empty and nobody can fill in here. "0" and "None" never get a card of their own.
- One orange button on the page: the next step. For a post it moves the post to its next status, and `PostStatusMenu` with `hasSteps={false}` beside it has every other status.
- A campaign, ad set and ad keep `PageHeader` with the tabs Overview and Learning, so nothing moves between the two. The top card (`AdItemHero`) starts with the result, not with the name.
- Boxes of the same size side by side say that all is equally important. Give the work the room, and keep the facts small.
- `DetailPageSkeleton` has the same shape. `hasPicture` for a page with a picture, `hasSide={false}` without the right column.
- Lists of projects use `ProjectsList`. `PromisedPostsBar` shows done against promised, with a line where today should be.

### FormSheet

```jsx
<AnimatePresence>
  {isFormOpen ? <RuleFormSheet rule={rule} onClose={() => setIsFormOpen(false)} /> : null}
</AnimatePresence>
```

- The form component holds the values and the `useMutation`, and returns a `FormSheet` with `title`, `hasUnsavedChanges`, `isSaving`, `canSave`, `saveLabel`, `onSave`, `onClose` and the fields.
- It is on the page only while it is open, so it starts fresh every time. `AnimatePresence` (framer-motion) around it lets it slide out when it closes. Every sheet and popup that is shown this way needs it; the `dialog` of `PageLayout` already has it. Two or more in one `AnimatePresence` each get a `key`.
- Call `onClose` in `onSuccess` only: a failed save keeps the sheet and what was typed.
- It is a real form: Enter in a field saves. Give every other button inside it `type="button"`.
- `MoreDetails` (`components/leads/`) keeps the seldom needed fields closed at first. `isOpen` opens them, for example when editing.
- Example: `components/crm/settings/AssignmentRuleFormSheet.jsx`.

## Patterns

| State | What the person sees |
|-------|----------------------|
| Loading | A list `RowsSkeleton`, a board `BoardSkeleton`, a chart `ChartSkeleton`, the page of one record `DetailPageSkeleton`. `DataTable` and `StatsCards` do it with `isLoading`. No skeleton for a single page. Titles, tabs and buttons that are known already stay visible. A reload keeps the content on the screen |
| Error | `ErrorBanner` with "Try again". It stands below the header, on the page of one record below the top card. What did not load is hidden, and a number shows "—", never "0" or "nothing here". Raw errors are reworded in `constants/shared/friendlyErrors`. A choice list shows a toast and tries again when it is opened again (`usePickerOptions`) |
| Empty | one sentence that says what to do next, with the button for it when the person may add something (`emptyAction`). With filters set it says that nothing matches. Above it stands a picture (`emptyPicture`, or `Illustration` outside a table): `nothing-found` with filters set, `all-caught-up` when all work is done, `free-day` for a day without plans, else the one of the thing that is missing, such as `no-leads`. Only where a whole table, card or page is empty: menus, board columns, charts and small lines stay text |
| Whole page instead of content | `Illustration`, a heading, one sentence and one button: `page-not-found`, `something-went-wrong` (a page broke), `no-connection` (the account did not load), `access-pending`, `link-not-valid` (share links), `check-your-inbox` (after an email was sent, in place of the form) |
| Saving | the button is disabled and shows a spinner. A sheet or popup stays open until it is done. A change in a row shows a small spinner on that row |
| Saved | a toast, then the new data, then the sheet closes |
| Failed | a toast with the message of the server. The sheet stays open |

- **The list of a `ComboBox`** opens on a click, on typing or with the arrow down, never by itself when a form opens: it would cover the form. Without a visible label it needs a `listTitle`, which screen readers read as its name.
- **Two fields next to each other** in a form that can be narrow: `@container` with `@sm:` columns, so the width of the form decides (`PostDateTimePicker`).
- **Work list** (Follow-ups): `StatsCards` that filter, links to leads to check, then one `DataTable`.
- **Whose turn it is** (a production plan): the steps and the next step in the top card, then one compact filter in the title row of the contents (`PlanContentsFilter`), the own choice first. Orange only for the person looking.
- **Settings cards** use `CrmSettingsCard` and `SaveSettingsButtons`. Undo and Save are always there, so nothing moves. On a phone the actions stand beside the card title, Undo as an icon, and the text below.
- **Every list that can grow has pages:** 30 rows, 10 in a group of tasks, 5 in a card of the Dashboard. The page numbers stay under the pointer, and on a phone they read "2 of 9". Never "Show more" or "Show all" with a number. "Select all" and the number in a title count all pages.
- **A summary** shows a few rows and a link (`DashboardCardLink`), or one row with the number and a button to the filtered list.
- **Dashboard:** `PageHeader` with the period of the numbers, then the numbers, Posts on time and Today, What needs you and My to-dos, Projects behind and Next shoots. On a phone What needs you comes first and the chart after the to-dos. Rows of two cards with the same columns (`DASHBOARD_ROW_CLASS`), equally high, so the edges line up and no gap stays open. Every card starts with `DashboardCardHeading`: icon, title, and a link or control on the right. In "What needs you" the icon of a row stands in a quiet box, since when is red when it is late. The whole row is a link, with its name and an arrow on the right, on a phone only the arrow. A button stands there only when it does something right here, such as Approve.
- **Account** (both portals): `AccountPersonCard`, then cards with label and value (`AccountCard`). Only facts from the data.
- **Pages outside the portals:** `LogoPage` (the logo and a card in the middle). A message for a whole page is a `MessageCard`. `LogoRings` is decoration. `usePageInfo` sets the title and description of the tab.
- **Words for a client:** statuses come from `clientStatusWords.js`, with the same bar as for the team, and orange stands only on what waits for the client. A plan says "Ask for a change" instead of "Reject", and "We are checking it" while only the team has to answer (`isClient` in `planAccess.js`).

## Open task and results

- **Open task:** the same top card on the page and in the sheet. The sheet and a phone show the rest in the tabs Details, Comments and Activity. A form takes the place of the sheet, and closing it brings the task back.
- **Results:** Social media and Ads start with one row for the account on the left and the period on the right, then how new the numbers are.
- **Ask Pulse** (`AskPulseButton`) is the first action in the title row of the results pages, Client report and Connected accounts, only an icon on a phone. In an answer, a table with more than three columns becomes a list on a phone.
- **Levels of ads:** a campaign, an ad set and an ad share `AdResultsPageLayout` and `LearningPageLayout`. Wide tables of numbers use `MetricsTable`: five columns first, the rest behind Columns, and on a phone the name with its numbers below.
- **A change or a gap** is said in words or with the number before: "32% worse", "14% from 102K". Better is green and worse is red, as on the Dashboard. A benchmark that is only a bit behind has no colour.
- **An account with a problem** has the button that solves it next to the problem.
- **An email to people outside the team** asks first and lists every address.

## Motion

The same as in DayFlow. A page opens at once, and its parts come in softly one after another: the title, its actions, the text, the tabs, the row with the switch or the period, then the cards.

- **`FadeIn`** goes around a whole card or section, once. A card further down comes in when it is scrolled into view. `kind="heading"` is for a loose line or a row of controls between the header and the cards. `StatCard`, `DataTable`, `ChartCard`, `RecordHero`, `DetailsCard`, `DashboardCard`, `PageHeader`, the sidebar and the header have it already, so never put one around them.
- **Tabs and switches** come in once, with the page, and stand still when another one is chosen. `PageHeader` does it for `tabs`, and `PageLayout` for `controls`: the row below the header with a `ViewSwitch`, a period or how new the numbers are. A switch inside a card, a sheet or a form has no motion of its own.
- **`TabFadeIn`** goes around what a choice shows, with `tab` as the choice: a tab, a day, a period, an account or a page of a list. The new content comes in softly, and the choice itself stands still. `PagedList` has it for its pages. `DataTable` and `ChartCard` have it too: give them the choice as `contentOf`.
- **`FadeInOnce`** goes around parts that a skeleton replaces while they load. They come in softly the first time only, as the details of a task do.
- **A part of a page that also stands in a sheet** keeps its `FadeIn`. The sheet puts `StandStillContext` around it, so there it stands still.
- **What stands still:** single rows of a list, cards on a board, the fields of a form, what is inside a sheet or popup, skeletons, errors, and the title, tabs and switch that stay the same on the next tab. A card that is new on the page brings its own `FadeIn`, so it gets no `TabFadeIn` around it. Typing in a search, a filter and data that loads again in the background move nothing.
- A sheet slides in 0.2 seconds, and the sidebar takes the same time to collapse.
- With reduced motion nothing moves: `FadeIn` and `TabFadeIn` ask for it, and `index.css` switches off every CSS animation. Another animation in JavaScript has to ask `REDUCED_MOTION_QUERY` (`constants/shared/reducedMotion.js`).

## Layout, navigation and header

`TeamLayout` and `ClientLayout` pass their links to one `SidebarLayout` (all in `components/layout/`). A page never draws its own navigation, except `PageTabs`. A new page starts at the top, and Back returns to the same place on the page before.

| Part | Rules |
|------|-------|
| Sidebar | Links sorted by job under small headings, no folding groups. Everyone sees only what they may open. A link and the title of its page say the same. The list is in `constants/layout/teamSidebar.js` and `clientSidebar.js`. Collapsed it shows icons with a tooltip. The signed-in person stands below the links with name and email, and does not scroll with them |
| Number on a link | Only for work that is late: overdue follow-ups. Red, never orange. The number on Notifications in the header is teal |
| Header | Search, New, then light or dark and Notifications as icons with a tooltip, then your picture with name and role. On a phone only the picture. It opens account, settings and sign out |
| New | `NewMenu`: what this role may add, with the forms that exist. In the header on a computer, in the phone bar on a phone |
| Phone bar | At most five: the most used pages, New in the middle as an orange circle that stands half above the bar, Menu at the end. Menu opens the sidebar |
| Search | `HeaderSearch`, also with Ctrl or Cmd + K. Finds pages by their name and old name, and for the team tasks, people, projects, clients and leads. A new page that is not in the sidebar goes into `teamSearchPages.js` |

- **Page:** `PageLayout` gives heading, description, actions, `wideAction`, `tabs`, `controls`, error and content. Without it, use `PageContent` with a `PageHeader`.
- **Tabs of one area** have the same heading and one component: `TasksTabs`, `ProjectsTabs`, `LeadsTabs`, `AnalyticsReportsTabs`, `SettingsTabs`, `GrowthTabs`. A tab that the person may not open is not shown.
- **What you click to change the view never moves.** After a click, tabs and switches stand at the same place, so the next click needs no search. `PageLayout` keeps the title and the actions in one row, then the description, then the tabs. A `ViewSwitch` stands first in its row, on the left; what only one view has comes after it. A short list leaves no empty space below it: nothing is forced to the height of the screen. Arrows stand before the text they change.
- **The tabs of one page have the same actions in the same place.** All three tabs of Tasks have a quick add line (on a phone a button) and the orange add button.
- **Works from 330 px wide.** Every tab and choice is visible: tabs stand closer together and a switch goes to a second row (already in `PageTabs` and `ViewSwitch`). Never hide a choice behind sideways scrolling, nobody finds it. On a phone a secondary action next to a title is only its icon, with a name for screen readers. On the page of a plan, "Add content" stands in the title bar of the contents there, and "Add post" of a social media project beside the title of its posts. The main button of a card has its own row, the others stand two by two. The period of a report or the person of Follow-ups stands below the tabs there (`wideAction` of `PageLayout`), and the period of a client's project beside the switch Posts and Tasks. A table of numbers scrolls inside its card, and its first column stays in place. A time stays together: `keepTimeTogether`. A chosen value in a picker is readable, or the picker gets its own row.
- **Nothing hides behind the phone bar:** it takes its own space below the page. What floats at the bottom right stands above it: `bottom-[calc(4.5rem+env(safe-area-inset-bottom))]` on a phone.
- **iPhone:** the bar and every sheet keep `env(safe-area-inset-bottom)` free.
