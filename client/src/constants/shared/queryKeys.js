// The name of each thing loaded from the server. The first word says what it holds, so after a change,
// invalidating the short key (such as QUERY_KEYS.CLIENTS) refreshes every list and page that shows it.
// Keys need no user id: AuthProvider clears everything when another person signs in.
export const QUERY_KEYS = {
  PROFILE: ["profile"],
  USER: ["user"],

  CLIENTS: ["clients"],
  CLIENT: (clientId) => ["clients", "one", clientId],
  CLIENT_WORK: (clientId) => ["clients", "work", clientId],
  CLIENT_HISTORY: (clientId) => ["clients", "history", clientId],
  CLIENT_SALES_HISTORY: (leadId) => ["clients", "sales-history", leadId],

  TEAM_MEMBERS: ["team-members"],
  TEAM_MEMBER: (memberId) => ["team-members", "one", memberId],
  TEAM_MEMBER_WORK: (memberId) => ["team-members", "work", memberId],

  // The bell and the Notifications page also show the pending approvals, which depend on who reviews them
  NOTIFICATIONS: ["notifications"],
  NOTIFICATIONS_LIST: ["notifications", "list"],
  NOTIFICATIONS_COUNT: (teamMemberId, teamRole) => ["notifications", "count", teamMemberId, teamRole],
  NOTIFICATIONS_APPROVALS: (teamMemberId, teamRole) => ["notifications", "approvals", teamMemberId, teamRole],

  TODOS: ["todos"],
};
