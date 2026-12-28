# Design

The rules for every screen of both portals and the website. Many come from DayFlow, the owner's reference project.

## Direction: calm and clean

Small text, soft corners and a lot of quiet space. The cut lines of the logo come back in the progress bars.

- **Type:** one font, Ovo, a little bolder for titles and big numbers. Nothing is larger than it must be. No capital letters for labels.
- **60, 30, 10:** about 60% of a page is surfaces and text, 30% teal (`primary`), 10% orange (`accent`).
- **Teal** is for actions, progress and what is chosen. **Orange** is for the one main action of a page (`variant="accent"`), New, and what waits for the person looking. Never for icons of a list or a card, except the number cards. **Red** is for late, errors and delete.
- **The cut bar:** progress is a bar cut into blocks (`StatusLabel`; `CutProgressBar` while numbers load), with the status written next to it.
- **A little above the page:** cards, buttons and the chosen item of a switch are raised. All of it is in `styles/raised.css`; never write another shadow. Only people are round.
- **Smooth moves:** the background or line of the chosen item slides to the next one with `SlidingTabIndicator`. A new row of choices uses `PageTabs`, `ViewSwitch` or this part. A bar that stays in place while a click scrolls the page is `fixed` with `layoutScroll`, as in `PublicHeader`, or the mark flies in from down the page. Not in number cards (`StatsCards`, `LearningKpiCards`): there the mark changes at once.
- **A button with only an icon** shows its name on hover and focus: `Button` does it with its `title` or `aria-label`. An icon that is no `Button` goes into `ButtonTooltip`.

## Logo and pictures

This is our own logo. It also stands at the top of both portals, for every organisation. Shared pages and the client report show the [organisation](#the-organisation) instead.

The source is `client/brand/logo-source.png`. When the logo changes, replace it and make all other files again. Paths are inside `client/`.

| File | Use |
|------|-----|
| `brand/` | the logo source. Not part of the website |
| `public/brand/logo-horizontal.png` | website, sign-in page and the pages of people without a portal |
| `public/brand/logo-mark.png` | the symbol alone: sidebar and header on a phone, in every organisation. Also the logo of the organisation Digi Carotene |
| `public/favicon.ico`, `public/icons/apple-touch-icon.png` | browser tab, iPhone and iPad home screen |
| `public/illustrations/` | pictures of empty, waiting and error screens. 272 × 272 px WebP, transparent |

In the app, take the path from `BRAND.logo`.

### The organisation

- **In the portals** the sidebar shows our symbol and name, also as the menu on a phone. The small line under the name is the organisation (`sidebarSmallText.js`); for Digi Carotene itself it is the name of the portal, "Team portal" or "Client portal". A long name is cut off. The collapsed sidebar and the header on a phone have only the symbol.
- **On shared pages** its own logo and name stand in the header. The client report has the same logo or letter with the name, and the email in the footer.
- **The browser tab** has the name of the organisation, in the portals and on shared pages.
- `OrganisationLogo` shows its small logo, 32 px high. Without one, or when it does not load, it is the first letter of the name on teal.
- `OrganisationName` is the name next to it, the first word teal, the others orange. A long name is cut off. Like our own name in the sidebar it is in Merriweather (`font-logo`), the only other font.

## Tokens

They are in `client/src/index.css`, for light and dark. Components never use a fixed colour, such as `amber-500` or a hex value, except the colours of the social platforms. The exact logo teal is also in `index.html` and `reportPdfStyles.js`, which can't read the tokens.

| Token | Use |
|-------|-----|
| `primary` | filled buttons and icons, the active choice, bars, focus ring. One step darker than the logo, so that white text on it is readable |
| `text-primary`, `text-destructive` | teal and red text. In dark mode they are lighter than the buttons |
| `secondary` | the light teal behind a chosen or hovered row. Use it with `secondary-foreground` |
| `accent` | the orange of the most important button |
| `attention`, `attention-text`, `attention-soft`, `attention-line` | what waits for the person looking: block or dot, text, background, edge |
| `background`, `card`, `popover`, `muted` | the page, cards, what floats, quiet small areas |
| `border`, `track` | lines and edges, the empty part of a bar |
| `status-done` | green: done, or better than before |
| `chart-1`, `chart-2` | the two colours of every chart: the main numbers, and a second line such as another month |

- Text has a contrast of at least 4.5. Never show something by colour alone.
- In dark mode the surfaces are neutral grey, with the same values as DayFlow.

## Sizes

| What | Size |
|------|------|
| Page title, section title, headline number | `page-title`, `section-title`, `big-number` |
| Normal text, small text | `text-sm` (14 px), `text-xs` (12 px). Nothing is smaller |
| Buttons and fields | 36 px; in rows, toolbars and filters 31 px: `size="sm"`, for an icon `size="icon-sm"` |
| A link in a text or above a field | `variant="link" size="inline"` |
| Corners | 10 px for controls (`rounded-md`), 16 px for cards (`rounded-xl`) |
| Raised parts | `raised-card`, `raised-button`, `raised-pill`, `raised-popup`, and `raised-icon` for small filled things that are no button. Set the colour with `[--face:var(--…)]`, not with `bg-…` |

- To make the whole app tighter or wider, change `--spacing` in `index.css`.
- Button variants: `accent` (once per page), `primary` (the default), `outline` (quiet, everything else), `ghost`, `destructive`, `destructive-outline`, `link`.
- Controls next to each other are equally high. Set it with `size`, never with a height or padding in `className`. `ViewSwitch` is always 36 px.
- The focus ring is for the keyboard. A menu or dialog closed with a click leaves none on its button (`skipFocusAfterClick`, already in `ui/`).
- Buttons of a row are always visible, never only on hover. A finger needs 44 px: small controls get it with `touch-area`.
- A card has `px-4` inside on a phone and `px-5` on a computer. A box inside a card is `border bg-background`, never a large area of `muted`.
- Mobile first: everything works from 330 px without scrolling sideways. Only week views and number tables scroll, inside their own card.

## Page, sheet or popup

| Use | For | Examples |
|-----|-----|----------|
| **Page** | a place you go to and may link to | a client, a task, adding several posts |
| **Sheet** | work on one record without losing the list. From the right, full screen on a phone | task details, add and edit forms, history |
| **Popup** | one short decision, with at most three fields | delete, reason for a lost lead, reschedule |

- A sheet never opens another sheet.
- Delete is a button beside Edit, never inside the edit form. One action is never hidden in a menu: "More" is only there for two or more.
- `FormSheet` asks before unsaved changes are lost. A page with a form uses `AskBeforeLeaving`.
- Some older forms still open in a popup. Build new ones, and every form you touch, with `FormSheet`.

## Components

shadcn parts are in `components/ui/`, our own in `components/shared/`, and a part of one area in the folder of that area. Icons: `lucide-react`. The props are explained above each component.

| Need | Use |
|------|-----|
| The top of a page | `PageLayout`, or `PageHeader` with `PageContent`. Every page has a short description, except the page of one record. `BackLink` only where there is no `PageHeader` |
| Parts of a page with their own address | `PageTabs` |
| Another view of the same data, or one of a few choices | `ViewSwitch` |
| Search and filters above a list | `TableFilters` with `TableSearchInput`, `FilterSelect`, `FilterMenu` |
| A period | `PeriodPicker` with `usePeriod()` |
| A list of records | `DataTable`, below |
| A list in a card or sheet | `PagedList`; `VirtualizedList` for very long ones |
| A list that people put in order themselves | `SortableList` with `useSaveOrder`, [below](#sortablelist) |
| Headline numbers | `StatsCards`. A card with `href` can filter the list below it |
| A status | `StatusLabel`, below |
| A person | `PersonName`, `PersonAvatar` |
| A chart | `ChartCard` with `DonutChart`, `HorizontalBarChart` or `ui/chart`. Red only for lost leads |
| An empty cell | `EmptyCell` |
| An add or edit form | `FormSheet`, below |
| A question before something that can't be undone | `ConfirmDialog`; `BulkDeleteBar` for several rows |
| The last actions of a record or a row | `MoreMenu`: one action is a button, two or more are in "More" |
| Fields | `ui/input`, `ComboBox`, `MultiSelect`, `DatePicker`, `TagInput`, `PasswordInput`, `ActiveStatusSwitchField`; a text area gets `formFieldClassName` |

### DataTable

- A row is one `grid` element with one cell for every column, in the same order, and `px-4 py-3 sm:px-5`. Use `DataTableRow` when the row opens a page, else `RowEditButton`.
- On a phone each row becomes a card by itself. So a cell never writes its own column name, and a pill stands inside a cell, it is not the cell.
- The column of the buttons is called "Actions" or has an empty label.

### SortableList

```jsx
const { sortedItems, isSavingOrder, saveOrder } = useSaveOrder({
  items: rules,
  saveIds: (ids) => updateAssignmentRuleOrder({ ids }),
  queryKey: QUERY_KEYS.ASSIGNMENT_RULES,
});

<SortableList
  items={sortedItems}
  getLabel={(rule) => rule.name}
  canSort={canEdit}
  disabled={isSavingOrder}
  onSort={saveOrder}
  renderRow={(rule, index) => <AssignmentRuleRow rule={rule} number={index + 1} … />}
/>
```

- Only the handle on the left moves a row: with the mouse, a finger, or Space and the arrow keys. Never add arrow buttons or a number field for the order.
- The new order shows and is saved at once. In a card with its own Save, such as Pipeline stages, it waits for Save.
- `canSort` is false for people who may not edit, and while a search or filter hides rows: the place between hidden rows is not clear.
- Use it only where the order means something and nothing else decides it. A list by date, name or status keeps that order.
- Example: `components/crm/settings/AssignmentRulesCard.jsx`.

### StatusLabel

- With steps: `<StatusLabel label={statusLabels[post.status]} {...POST_STEPS[post.status]} needsYou={…} />`. Without steps it is a dot: `<StatusLabel label="Active" isOn />`.
- `needsYou` makes the next block orange. Pass it only when the person looking has to act.
- Where the bar does not fit, as in the posts calendar and the reports, a post has the colour of `POST_COLORS`: orange still needs work, teal is ready and strongest when posted, red is late.

### Pages of one record

A person opens such a page with three questions: what is this, how is it going, and what do I do now? The first card answers all three without scrolling. The task page (`TaskView`) is the example to copy.

1. **The top card, `RecordHero`,** instead of `PageHeader`: where it belongs, the name, one line of `RecordFact` (who, until when), how far it is, and last the next step with the one orange button. Edit, Share and Delete stand beside it, or "More" when there are two or more actions besides Edit and Share.
2. **Two columns, `RecordColumns`:** the work on the left, first what has to be done, then the talk about it. The quiet facts on the right (`DetailsCard`), on a phone below.

- How far it is: `StepsBar` when it goes through steps with names, else `RecordNumbers`, at most four. No `StatsCards`, except as filters of the list below them.
- `SectionCard` is one part of the work. Without `children` it is one low row: an empty part never takes a whole card.
- Every fact stands once. Leave out what is empty and nobody can fill in here.
- A campaign, ad set and ad keep `PageHeader` with their tabs, and their top card (`AdItemHero`) starts with the result.
- `DetailPageSkeleton` has the same shape while the page loads.

### FormSheet

```jsx
<AnimatePresence>
  {isFormOpen ? <RuleFormSheet rule={rule} onClose={() => setIsFormOpen(false)} /> : null}
</AnimatePresence>
```

- The form component holds the values and the `useMutation`, and returns a `FormSheet`. It is on the page only while it is open, so it starts fresh every time.
- `AnimatePresence` lets it slide out. Two or more in one `AnimatePresence` each get a `key`. The `dialog` of `PageLayout` already has it.
- Call `onClose` in `onSuccess` only: a failed save keeps the sheet and what was typed.
- **A label is a short, standard name:** one to three words, never a question or a sentence. What needs explaining goes into the placeholder or a hint. The same thing has the same name in the form, table, filter, details and messages. Only the field for people is `Assign to` in a form and `Assignee` everywhere else.
- Enter in a field saves, so every other button inside it needs `type="button"`.
- `MoreDetails` keeps the seldom needed fields closed at first.
- Example: `components/crm/settings/AssignmentRuleFormSheet.jsx`.

## Patterns

| State | What the person sees |
|-------|----------------------|
| Loading | `DataTable` and `StatsCards` do it with `isLoading`. Else `RowsSkeleton`, `BoardSkeleton`, `ChartSkeleton` or `DetailPageSkeleton`. Titles, tabs and buttons that are known already stay visible |
| Error | `ErrorBanner` with "Try again", below the header or the top card. Raw errors are reworded in `friendlyErrors` |
| Empty | one sentence that says what to do next, with the button for it when the person may add something. With filters set it says that nothing matches. A picture (`emptyPicture`, `Illustration`) only where a whole table, card or page is empty |
| Whole page instead of content | `Illustration`, a heading, one sentence and one button |
| Saving | the button is disabled and shows a spinner. A sheet or popup stays open until it is done |
| Saved | a toast, then the new data, then the sheet closes |
| Failed | a toast with the message of the server. The sheet stays open |

- **Every list that can grow has pages:** 30 rows, 10 in a group of tasks, 5 in a card of the Dashboard. Never "Show more". "Select all" and the number in a title count all pages. A summary shows a few rows and a link. Only a `SortableList` shows all rows, so that every place can be reached.
- **A `ComboBox`** never opens by itself when a form opens: it would cover the form. Without a visible label it needs a `listTitle`. A field with our own list has `autoComplete="off"`.
- **Two fields next to each other** in a form that can be narrow: `@container` with `@sm:` columns, so the width of the form decides.
- **Settings cards** use `CrmSettingsCard` and `SaveSettingsButtons`. Undo and Save are always there, so nothing moves.
- **Dashboard:** every card starts with `DashboardCardHeading`. The whole row is a link; a button stands there only when it does something right here, such as Approve.
- **Pages outside the portals:** `LogoPage`, with a `MessageCard` for a message. `usePageInfo` sets the title of the tab.
- **Words for a client:** statuses come from `clientStatusWords.js`. A plan says "Ask for a change" instead of "Reject", and "We are checking it" while only the team has to answer.
- **A change or a gap** is said in words or with the number before: "32% worse", "14% from 102K". Better is green, worse is red, and a bit behind has no colour.
- **Wide tables of numbers** use `MetricsTable`: five columns first, the rest behind Columns, and on a phone the name with its numbers below.
- **An email to people outside the team** asks first and lists every address.

## Motion

A page opens at once, and its parts come in softly one after another. With reduced motion nothing moves; an animation in JavaScript has to ask `REDUCED_MOTION_QUERY`.

- **`FadeIn`** goes around a whole card or section, once. The shared cards, tables and headers have it already, so never put one around them.
- **`TabFadeIn`** goes around what a choice shows, with `tab` as the choice. Tabs and switches themselves stand still. `DataTable` and `ChartCard` have it: give them the choice as `contentOf`.
- **`FadeInOnce`** goes around parts that a skeleton replaces while they load.
- **`StandStillContext`** in a sheet keeps parts still that move on a page.
- **What stands still:** single rows, cards on a board, fields, what is inside a sheet or popup, skeletons and errors. Typing in a search, a filter and data that loads again move nothing.

## Layout, navigation and header

`TeamLayout` and `ClientLayout` pass their links to one `SidebarLayout`. A page never draws its own navigation, except `PageTabs`.

| Part | Rules |
|------|-------|
| Sidebar | Links sorted by job under small headings, no folding groups. Everyone sees only what they may open. A link and the title of its page say the same |
| Number on a link | Only for work that is late: overdue follow-ups. Red. The number on Notifications in the header is teal |
| Header | Search, New, then light or dark and Notifications, then your picture, which opens account, settings and sign out |
| Phone bar | At most five: the most used pages, New in the middle, Menu at the end |
| Search | Finds pages by their name and old name, and records. A new page that is not in the sidebar goes into `teamSearchPages.js` |

- **Tabs of one area** have the same heading, the same actions in the same place, and one component, such as `TasksTabs`. A tab that the person may not open is not shown.
- **What you click to change the view never moves,** so the next click needs no search. A `ViewSwitch` stands first in its row, and what only one view has comes after it.
- **Every tab and choice is visible.** Never hide one behind sideways scrolling, nobody finds it.
- **On a phone** a secondary action next to a title is only its icon, with a name for screen readers (`sr-only sm:not-sr-only`). The main button of a card has its own row. The first column of a table of numbers stays in place. A time stays together: `keepTimeTogether`.
- **Nothing hides behind the phone bar:** what floats at the bottom right stands above it, `bottom-[calc(4.5rem+env(safe-area-inset-bottom))]`. The bar and every sheet keep `env(safe-area-inset-bottom)` free.
