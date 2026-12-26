// Roles as the profile sends them (`access`), for the tests about what someone may open
const makeRole = (permissions) => ({ role_id: "role-1", role_name: "A role", is_admin: false, permissions });

export const ROLES = {
  admin: { ...makeRole({}), is_admin: true },
  designer: makeRole({
    dashboard: { read: "all" },
    tasks: { read: "own", create: "all" },
    posts: { read: "own" },
    productionPlans: { read: "own" },
    shoots: { read: "all" },
    projects: { read: "own" },
    results: { read: "all" },
    reports: { read: "all" },
  }),
  sales: makeRole({ tasks: { read: "own", create: "all" }, leads: { read: "own", create: "all" }, crmSettings: { read: "all" } }),
  onlyMeetings: makeRole({ leads: { read: "all" } }),
  onlyAuditLog: makeRole({ auditLog: { read: "all" } }),
  createWithoutRead: makeRole({ posts: { create: "all" } }),
  empty: makeRole({}),
  noRole: { role_id: null, role_name: null, is_admin: false, permissions: {} },
};
