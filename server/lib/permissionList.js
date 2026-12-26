const SCOPES = ["own", "all"];
const ON = ["all"];

// Every screen with its actions, and what a role may save for each. The client has the same list with the words
// (client/src/constants/shared/permissions.js): change both together
export const PERMISSIONS = {
  dashboard: { read: ON },
  tasks: { read: SCOPES, create: ON, update: SCOPES, delete: SCOPES },
  posts: { read: SCOPES, create: ON, update: SCOPES, delete: SCOPES, approve: ON },
  productionPlans: { read: SCOPES, create: ON, update: SCOPES, delete: SCOPES, contents: ON, approve: ON },
  shoots: { read: ON, update: ON, delete: ON },
  clients: { read: SCOPES, create: ON, update: SCOPES, delete: SCOPES },
  projects: { read: SCOPES, create: ON, update: SCOPES, delete: SCOPES, socials: ON },
  results: { read: ON, create: ON, update: ON },
  reports: { read: ON },
  leads: { read: SCOPES, create: ON, update: SCOPES, delete: SCOPES, assign: ON, import: ON },
  crmSettings: { read: ON, update: ON },
  team: { read: ON },
  auditLog: { read: ON },
};
