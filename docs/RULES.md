# Rules

For every change, in the client and the server. When two options work, take the simpler one. If a rule blocks you, stop and ask the owner.

## Simple first

- **KISS:** the easiest solution that works, that a beginner can read from top to bottom.
- **YAGNI:** build only what is needed now. No "maybe later" options, props or helpers.
- **KISS and YAGNI beat DRY.** Repeating a few clear lines is better than a shared abstraction.
- No extra layers: no repositories, base classes, factories, wrappers or generic CRUD hooks.
- Same problem, same solution, everywhere. Copy the pattern that is already there.
- One function does one job. Return early instead of nesting.
- Few derived values. Compute one where it is used; do not build one derived value from another.
- Plain JavaScript (`.js`, `.jsx`) in the client and the server, shadcn components too (`"tsx": false` in `components.json`). A package written in TypeScript is fine: we only import it.
- Files stay under 120 lines (not `components/ui/`, generated files and tests). Split by responsibility; never compress code to fit.
- Delete unused code, files and packages at once. Git keeps the history.

## Names

Name a thing after **what the user sees or does**, not how the code works inside. A new developer should guess what a file does from its name alone.

| Avoid | Use | Why |
|-------|-----|-----|
| `ShellSidebar`, `ShellNavSearch` | `Sidebar`, `HeaderSearch` | nobody sees a "shell" |
| `Phantom`, `DirectoryTable` | `LoadingSkeleton`, `DataTable` | says what is on the screen |
| `isDirty`, `confirmIfDirty` | `hasUnsavedChanges`, `askBeforeLeaving` | reads like a sentence |
| `useLeaveGuards` | `useWarnBeforeClosing` | says what happens |
| `runAdBackfill` | `syncMetaAds` | the word on the button, not the technique |

- Avoid `shell`, `chrome`, `registry`, `guard`, `gate`, `rail`, `strip`, `mark`, `store`, `payload`, `phantom`, `dirty`, `Two`.
- Components are things (`ClientsTable`), functions are actions (`updateClient`), booleans are claims (`isSaving`, `hasUnsavedChanges`).
- The same thing has the same name everywhere: page, service, controller and address (`fetchClients`, `getClients`, `GET /clients`).
- Never rename database tables, columns or functions, page addresses, or `localStorage` keys: they hold live data and links.

## Comments

- One short line above each step that needs it, in plain words: `// Fetch the clients using the clients API`.
- One line above a component: what it shows on the screen.
- Say what happens or why. Never repeat the code.

## Client

- The flow is always: page → `useQuery` / `useMutation` → function in `services/` → our API. The client never talks to Supabase, Meta, Google or Gemini.
- Every service function is one `axios` call with an entry from `constants/API.js`, then `return res.data`.
- A page reads in order: state, queries, small functions, loading and error, then one `return`.
- The component that changes data owns its `useMutation`: `XFormDialog` saves, `DeleteXDialog` deletes.
- Server data lives only in TanStack Query, with keys from `constants/shared/queryKeys.js`. Use `useState` for the rest. No copies of the same state.
- Write a custom hook only for a browser API, an animation, or logic that several screens use.
- Names: `PascalCase.jsx` components, `useThing.js` hooks, `thingsService.js` services, `kebab-case` folders. No barrel files.
- Our brand from the brand manifest, the name of an agency from `useOrganisation()`, colours only from the theme, routes from constants.
- The desktop app ([planned](./DEPLOY.md#desktop-app)) will be the same client, with a difference only where the desktop needs one, such as Google sign-in.

## Loading, error and empty: the same everywhere

- **Loading:** `isPending` shows a skeleton in the shape of the page. A reload keeps the content on screen.
- **Error:** `isError` shows `ErrorBanner` with "Try again". After `isLoadingError`, hide the content: never show "0" or "nothing here" for data that did not load.
- **Empty:** loaded, but no rows: say what to do next.
- **Saving:** `isPending` disables the button and shows a spinner. A dialog stays open until the save is done ([how](./DESIGN.md#patterns)).
- **Saved:** a toast, then `invalidateQueries`, then close the dialog.
- **Failed:** `onError: (error) => showToast("error", error.message)`. The message comes from the server.
- Ask with `ConfirmDialog` before every delete.

## Server

- `routes/x.js` lists the addresses. `controllers/xController.js` holds the functions.
- A controller reads top to bottom: check the values, run the query, answer.
- **Read and write through `res.locals.supabase`,** the Supabase client that carries the caller's login, so row level security still decides who may see and change what ([why](./ARCHITECTURE.md#decisions)). Never add the service role key.
- The server checks every value and answers `{ error: "clear message" }`. A form only checks that required fields are filled.
- One or two checks stand in the controller. More go into `findProblem(values)` above it: the text of the first problem, or `null`. It moves to `lib/` only when several controllers use it or the controller gets too long.
- A row that is missing or not allowed is a 404. An update or delete that changed no row is not a success.
- Send only the columns the screen needs. Raw database, Meta or Google errors are logged, never sent.
- New endpoint: controller, route, `constants/api-addresses/`, service.
- Addresses are plain nouns, the method says the action: `GET /clients`, `POST /clients`, `PUT /clients/:id`, `DELETE /clients/:id`. At most one level below that: `/tasks/:id/comments`.

## Tests

- Vitest, in `client/test/<area>/` and `server/test/`. Run them with `bun run test`; plain `bun test` starts Bun's own runner instead.
- Logic with edge cases (dates, counts, links, order, access) gets a small test, named after what it covers. The test name says the rule in plain words.

## UI

- Mobile-first (375 px), light and dark, shadcn/ui, accessible, respects reduced motion. Components and patterns: [DESIGN.md](./DESIGN.md).

## Safety and scope

- Access rules: [SECURITY.md](./SECURITY.md). Ask before schema, RLS, auth or integration changes, and check the impact before anything destructive.
- A refactor keeps behaviour unchanged. Build only what [PRD.md](./PRD.md) covers.
- Never commit `.env`, `config.php` or keys. Never put a secret in a `VITE_*` value.
- Commit and push only when asked. A push to `main` deploys the live site ([DEPLOY.md](./DEPLOY.md)), and the repo is public.

## Done means checked

Lint, tests and build pass, you have seen the actual result on phone and desktop, and the docs match the code. Each fact lives in one doc; link to it instead of repeating it.
