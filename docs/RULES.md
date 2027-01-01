# Rules

For every change, in `client/` and `server/`. If a rule blocks you, ask the owner.

## Simple first

- **KISS and Occam:** the simplest code that handles every case. A beginner can read it from top to bottom.
- **YAGNI:** build only what is needed now. No options, props or helpers for later.
- **Both beat DRY.** A few repeated clear lines are better than a shared abstraction.
- Flat, not nested: return early, and move JSX deeper than about 5 levels into its own component.
- No needless layers: no repositories, base classes, factories, wrappers or generic CRUD hooks.
- No provider for what TanStack Query or a hook already gives.
- Short import chains: import from the file that holds the value. No re-exports, no barrel files.
- A tiny file with one importer belongs in that importer, unless a test covers it.
- **Every value is written once:** brand, colours, page addresses, API addresses, query keys, limits.
- Same problem, same solution. Copy the pattern that is already there.
- Files stay under 120 lines (not `components/ui/`, `components/reui/` and tests). Split by job; never squeeze code to fit.
- Plain JavaScript (`.js`, `.jsx`), also for shadcn components. Never change an object in place, make a new one.
- Delete unused code, files and packages at once. Git keeps the history.

## Names

Name a thing after **what a person sees on the screen**. Put the area first: `AppSidebarHeader`, `LeadStageField`.

| Avoid | Use | Why |
|-------|-----|-----|
| `AppShell`, `SidebarLayout` | `AppLayout` | the frame of the whole app |
| `SidebarLogo` | `AppSidebarHeader` | the place on the screen |
| `PhoneBar` | `AppBottomNav` | the bar at the bottom |
| `RecordHero` | `DetailHero` | the top of a detail page |
| `phoneUtils.js` | `phone.js` | "Utils" says nothing |
| `isDirty`, `resolveStage` | `hasUnsavedChanges`, `getStage` | reads like a sentence |

- Components are things (`ClientsTable`), functions are actions (`updateClient`), booleans are claims (`isSaving`).
- No `Utils`, `Helper`, `Manager`, `Wrapper` or `Outlet`. Avoid `shell`, `registry`, `gate`, `guard`, `payload`, `resolve`.
- One word for one thing in page, component, service, controller and address: `fetchClients`, `getClients`, `GET /clients`.
- `PascalCase.jsx` components, `useThing.js` hooks, `thingsService.js` services, `kebab-case` folders.
- **Never rename** database tables, columns or functions, page addresses, URL parameters or browser storage keys. They hold live data and links.

## Comments

- One short line above a step that needs it, in plain words: `// Fetch the clients using the clients API`.
- One line above a component: what it shows. Say what happens or why, never repeat the code.

## Data: one pattern

`useQuery` / `useMutation` → a function in `services/` → `axios` → an entry of `API_URL`. The client talks only to our server.

```jsx
// constants/api-addresses/clientsApi.js
GET_CLIENTS: { url: `${BASE}/clients`, type: REQUEST_TYPE.GET },

// services/clients/clientsService.js
export async function fetchClients() {
  const res = await axios({ url: API_URL.GET_CLIENTS.url, method: API_URL.GET_CLIENTS.type });
  return res.data;
}

// pages/team/ClientsPage.jsx
const clients = useQuery({ queryKey: QUERY_KEYS.CLIENTS, queryFn: fetchClients });

// components/clients/DeleteClientDialog.jsx
const deleteMutation = useMutation({
  mutationFn: () => deleteClient(client.id),
  onSuccess: () => {
    showToast("success", "Client deleted.");
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CLIENTS });
    onDeleted();
  },
  onError: (error) => showToast("error", error.message), // the message comes from the server
});
```

- The component that changes data owns its mutation: `ClientFormSheet` saves, `DeleteClientDialog` deletes.
- Server data lives only in TanStack Query, with keys from `QUERY_KEYS`. `useState` is for the rest. Never copy state.
- A custom hook only for a browser API, an animation, or logic that several screens share.
- A page reads in order: state, queries, small functions, one `return`.

## States: the same everywhere

| State | Do |
|-------|----|
| Loading (`isPending`) | a skeleton in the shape of the page. A reload keeps the content |
| Error (`isError`) | `ErrorBanner` with "Try again". After `isLoadingError` hide the content: never show "0" or "nothing here" for data that did not load |
| Empty | one sentence that says what to do next |
| Saving | the button is disabled and shows a spinner. The form stays open |
| Saved | a toast, refresh the query, close the form |
| Failed | a toast. The form stays open with what was typed |
| Delete | ask with `DeleteConfirmationModal` first |

## Server

- `routes/` lists the addresses, `controllers/` does the work: check the values, run the query, answer.
- Query only through `res.locals.supabase`, which carries the caller's login, so the database decides who may do it. **Never add the service role key.**
- The server checks every value and answers `{ error: "clear message" }`. The form only checks required fields.
- One or two checks stand in the controller. More go into `findProblem(values)`: the first problem as text, or `null`.
- A row that is missing or hidden is a 404, a missing permission is a 403. An update or delete that changed no row is not a success.
- Send only the columns the screen needs. Log raw errors, never send them.
- Addresses are nouns: `GET /clients`, `PUT /clients/:id`. At most one level below that: `/tasks/:id/comments`.
- New endpoint: controller, route, `constants/api-addresses/`, service.

## UI

Mobile first (375 px), light and dark, accessible, reduced motion. Parts and patterns: [DESIGN](./DESIGN.md).

## Tests

Vitest, in `client/test/<area>/` and `server/test/`. Logic with edge cases (dates, counts, order, access) gets a small test whose name says the rule. Use `bun run test`: plain `bun test` starts another runner.

## Safety

- Ask before a change of schema, access rules, login or integrations. [SECURITY](./SECURITY.md)
- A refactor keeps behaviour, texts and design.
- The repository is public. Never commit `.env`, keys, or details of an open weakness. No secret in a `VITE_*` value.
- Commit and push only when asked. A push to `main` changes the live site. [DEPLOY](./DEPLOY.md)

## Done means checked

Lint, tests and build pass, you saw the result on phone and desktop, and the docs match the code. Each fact stands in one doc; link to it.
