// The name of each thing loaded from the server. The first word says what it holds, so after a change,
// invalidating the short key (such as QUERY_KEYS.CLIENTS) refreshes every list and page that shows it.
// Keys need no user id: AuthProvider clears everything when another person signs in.
export const QUERY_KEYS = {
  PROFILE: ["profile"],
  USER: ["user"],

  CLIENTS: ["clients"],
  CLIENT: (clientId) => ["clients", "one", clientId],
  ALL_CLIENT_WORK: ["clients", "work"],
  CLIENT_WORK: (clientId) => ["clients", "work", clientId],
  CLIENT_HISTORY: (clientId) => ["clients", "history", clientId],

  TEAM_MEMBERS: ["team-members"],
  ADMINS: ["team-members", "admins"],
  TEAM_MEMBER: (memberId) => ["team-members", "one", memberId],
  TEAM_MEMBER_NAMES: (memberIds) => ["team-members", "names", memberIds],
  ALL_TEAM_MEMBER_WORK: ["team-members", "work"],
  TEAM_MEMBER_WORK: (memberId) => ["team-members", "work", memberId],

  // PROJECTS is all three kinds. SM_PROJECTS is the user's own list, ALL_SM_PROJECTS every one they may open.
  // SM_PROJECT also holds the posts and team members of its page. TASK_PROJECT is the project of an open task, any kind
  PROJECTS: ["projects"],
  SM_PROJECTS: ["projects", "sm"],
  ALL_SM_PROJECTS: ["projects", "sm", "all"],
  SM_PROJECT: (projectId) => ["projects", "sm", "one", projectId],
  CLIENT_SM_PROJECTS: (clientId) => ["projects", "sm", "client", clientId],
  DEV_PROJECTS: ["projects", "dev"],
  DEV_PROJECT: (projectId) => ["projects", "dev", "one", projectId],
  CLIENT_DEV_PROJECTS: (clientId) => ["projects", "dev", "client", clientId],
  OTHER_PROJECTS: ["projects", "other"],
  OTHER_PROJECT: (projectId) => ["projects", "other", "one", projectId],
  CLIENT_OTHER_PROJECTS: (clientId) => ["projects", "other", "client", clientId],
  TASK_PROJECT: (projectId) => ["projects", "of-task", projectId],

  // POSTS_LIST holds the user's own posts of these days, such as a month of the calendar.
  // The next four hold every post the user may open
  POSTS: ["posts"],
  POSTS_LIST: (from, to) => ["posts", "list", from, to],
  ALL_POSTS: ["posts", "all"],
  TODAYS_POSTS: (day) => ["posts", "today", day],
  POSTED_POSTS: (year, month) => ["posts", "posted", year, month],
  REPORT_POSTS: (from, to) => ["posts", "report", from, to],
  POST: (postId) => ["posts", "one", postId],
  CLIENT_POSTS: (clientId) => ["posts", "client", clientId],

  // PRODUCTION_PLAN also holds the contents of the plan
  PRODUCTION_PLANS: ["production-plans"],
  PRODUCTION_PLAN: (planId) => ["production-plans", "one", planId],
  CLIENT_PRODUCTION_PLANS: (clientId) => ["production-plans", "client", clientId],

  // The busy slots are the times that are taken, for the booking calendar
  SHOOT_BOOKINGS: ["shoot-bookings"],
  SHOOT_BUSY_SLOTS: ["shoot-bookings", "busy-slots"],

  // What a guest with a share link sees. It belongs to no account, so it stays when someone signs out
  SHARED: ["shared"],
  SHARED_PROJECT: (token) => ["shared", "project", token],
  SHARED_PLAN: (token) => ["shared", "plan", token],

  // CHATS is the chat window behind the header icon
  CHATS: ["chats"],
  PROJECT_MESSAGES: (projectId) => ["project-messages", projectId],

  // The number on the bell also counts the pending approvals
  NOTIFICATIONS: ["notifications"],
  NOTIFICATIONS_LIST: ["notifications", "list"],
  NOTIFICATIONS_COUNT: ["notifications", "count"],
  NOTIFICATIONS_APPROVALS: ["notifications", "approvals"],

  TODOS: ["todos"],

  // CRM_SETTINGS also holds the values of all picklists
  CRM_SETTINGS: ["crm-settings"],
  ASSIGNMENT_RULES: ["assignment-rules"],
  CRM_PREFERENCES: ["crm-preferences"],
  AUDIT_LOG: (filters, page) => ["audit-log", filters, page],

  // LEAD_DUPLICATES holds the leads and clients with the same phone or email as in the lead form
  CRM_SAVED_VIEWS: ["crm-saved-views"],
  LEAD_DUPLICATES: (contact, leadId) => ["lead-duplicates", contact, leadId],

  // LEADS is every list, page and number that is made from leads and their activities. LEAD also holds the timeline,
  // and TODAY the work of one day. CLIENT_SALES_HISTORY is on the page of the client that a lead became
  LEADS: ["leads"],
  LEADS_LIST: ["leads", "list"],
  LEAD: (leadId) => ["leads", "one", leadId],
  LEAD_MATCHING_CLIENTS: (leadId) => ["leads", "matching-clients", leadId],
  LEAD_ACTIVITIES: ["leads", "activities"],
  LEAD_MEETINGS: ["leads", "meetings"],
  TODAY: (ownerId, date) => ["leads", "today", ownerId, date],
  CLIENT_SALES_HISTORY: (leadId) => ["leads", "sales-history", leadId],
  DELETED_LEADS: ["leads", "deleted"],
  LEADS_COUNTS: ["leads", "counts"],
  OVERDUE_FOLLOW_UPS: ["leads", "overdue-follow-ups"],
  SALES_OVERVIEW: (from, to) => ["leads", "overview", from, to],

  // TASKS is every list of tasks. ALL_TASKS is for the All tasks page, project pages and the Work panel, and
  // NEEDS_ATTENTION for the dashboard. My Tasks can also show the tasks of a teammate
  TASKS: ["tasks"],
  ALL_TASKS: ["tasks", "all"],
  MY_TASKS: (memberId) => ["tasks", "mine", memberId],
  NEEDS_ATTENTION: ["tasks", "needs-attention"],
  TASK_SEARCH: (term) => ["tasks", "search", term],
  CLIENT_TASKS: ["tasks", "client"],

  // An open task (by its id or key) and its parts. TASK_KEYS is what the task keys in a chat stand for
  OPEN_TASKS: ["tasks", "one"],
  TASK: (idOrKey) => ["tasks", "one", idOrKey],
  SUBTASKS: (taskId) => ["tasks", "subtasks", taskId],
  TASK_COMMENTS: (taskId) => ["tasks", "comments", taskId],
  TASK_DEPENDENCIES: (taskId) => ["tasks", "dependencies", taskId],
  TASK_KEYS: (keys) => ["tasks", "keys", keys],

  // Not in TASKS: the version of the task loads its activity again, and only its owner changes a checklist
  TASK_ACTIVITY: (taskId, version) => ["task-activity", taskId, version],
  TASK_CHECKLIST: (taskId) => ["task-checklist", taskId],

  TASK_SAVED_VIEWS: ["task-saved-views"],
};
