// Every screen and what a role may do there. Settings → Roles shows this list, and the server checks the same names
// (server/lib/permissionList.js): change both together. A role saves "all" or "own" for each action, or leaves it out.
// own: the words for "only mine". An action without it is only on or off, and on is "all"
export const SCREENS = [
  { id: "dashboard", label: "Dashboard", actions: [{ id: "read", label: "Open the dashboard" }] },
  {
    id: "tasks",
    label: "Tasks",
    actions: [
      { id: "read", label: "View tasks", all: "All tasks", own: "Only tasks I work on" },
      { id: "create", label: "Create tasks" },
      { id: "update", label: "Edit tasks", all: "All tasks they can see", own: "Only tasks they created, do or manage" },
      { id: "delete", label: "Delete tasks", all: "All tasks they can see", own: "Only tasks they created or manage" },
    ],
  },
  {
    id: "posts",
    label: "Posts",
    actions: [
      { id: "read", label: "View posts", all: "All posts", own: "Only posts of my projects" },
      { id: "create", label: "Create posts" },
      { id: "update", label: "Edit posts", all: "All posts they can see", own: "Only posts they created" },
      { id: "delete", label: "Delete posts", all: "All posts they can see", own: "Only posts they created" },
      { id: "approve", label: "Add posts for a past day without approval" },
    ],
  },
  {
    id: "productionPlans",
    label: "Production plans",
    actions: [
      { id: "read", label: "View plans", all: "All plans", own: "Only plans I work on" },
      { id: "create", label: "Create plans" },
      { id: "update", label: "Edit plans", all: "All plans they can see", own: "Only plans they created" },
      { id: "delete", label: "Delete plans", all: "All plans they can see", own: "Only plans they created" },
      { id: "contents", label: "Add, edit and delete contents" },
      { id: "approve", label: "Give the approvals" },
    ],
  },
  {
    id: "shoots",
    label: "Shoots",
    actions: [
      { id: "read", label: "View shoots" },
      { id: "update", label: "Change, complete and cancel shoots" },
      { id: "delete", label: "Delete shoots" },
    ],
  },
  {
    id: "clients",
    label: "Clients",
    actions: [
      { id: "read", label: "View clients", all: "All clients", own: "Only clients of my projects and plans" },
      { id: "create", label: "Create clients" },
      { id: "update", label: "Edit clients", all: "All clients they can see", own: "Only clients they created" },
      { id: "delete", label: "Delete clients", all: "All clients they can see", own: "Only clients they created" },
    ],
  },
  {
    id: "projects",
    label: "Projects",
    actions: [
      { id: "read", label: "View projects", all: "All projects", own: "Only my projects" },
      { id: "create", label: "Create projects" },
      { id: "update", label: "Edit projects", all: "All projects they can see", own: "Only projects they created" },
      { id: "delete", label: "Delete projects", all: "All projects they can see", own: "Only projects they created" },
      { id: "socials", label: "Edit the social links" },
    ],
  },
  {
    id: "results",
    label: "Social media and Ads",
    actions: [
      { id: "read", label: "View results and ask Pulse" },
      { id: "create", label: "Connect accounts" },
      { id: "update", label: "Decide on benchmarks" },
    ],
  },
  { id: "reports", label: "Analytics & Reports", actions: [{ id: "read", label: "View and send reports" }] },
  {
    id: "leads",
    label: "Follow-ups, Leads and Meetings",
    actions: [
      { id: "read", label: "View leads", all: "All leads", own: "Only my leads and those without an owner" },
      { id: "create", label: "Create leads" },
      { id: "update", label: "Edit leads", all: "All leads they can see", own: "Only leads they own" },
      { id: "delete", label: "Delete leads", all: "All leads they can see", own: "Only leads they own" },
      { id: "assign", label: "Give leads to others and merge them" },
      { id: "import", label: "Import and export leads" },
    ],
  },
  {
    id: "crmSettings",
    label: "CRM settings",
    actions: [
      { id: "read", label: "View the CRM settings" },
      { id: "update", label: "Change the CRM settings" },
    ],
  },
  { id: "team", label: "Team", actions: [{ id: "read", label: "View team members" }] },
  { id: "auditLog", label: "Audit log", actions: [{ id: "read", label: "View the audit log" }] },
];
