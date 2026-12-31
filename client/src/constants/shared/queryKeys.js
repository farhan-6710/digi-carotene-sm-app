import { RESULTS_QUERY_KEYS } from "@/constants/shared/resultsQueryKeys";
import { TASK_QUERY_KEYS } from "@/constants/shared/taskQueryKeys";

// The name of each thing loaded from the server. The first word says what it holds, so after a change,
// invalidating the short key (such as QUERY_KEYS.CLIENTS) refreshes every list and page that shows it.
// Keys need no user id: AuthProvider clears everything when another person signs in.
export const QUERY_KEYS = {
  PROFILE: ["profile"],

  // The own organisation with its contact details. Its name and logo also come with the profile.
  // ORGANISATION_KEYS says only which keys of Meta and Google Ads are saved
  ORGANISATION: ["organisation"],
  ORGANISATION_KEYS: ["organisation", "keys"],

  CLIENTS: ["clients"],
  CLIENT: (clientId) => ["clients", "one", clientId],
  CLIENT_HISTORY: (clientId) => ["clients", "history", clientId],

  // TEAM_MEMBER_WORK is their projects and production plans
  TEAM_MEMBERS: ["team-members"],
  ADMINS: ["team-members", "admins"],
  TEAM_MEMBER: (memberId) => ["team-members", "one", memberId],
  TEAM_MEMBER_NAMES: (memberIds) => ["team-members", "names", memberIds],
  ALL_TEAM_MEMBER_WORK: ["team-members", "work"],
  TEAM_MEMBER_WORK: (memberId) => ["team-members", "work", memberId],
  TEAM_MEMBER_PROJECTS: (memberId) => ["team-members", "work", memberId, "projects"],
  TEAM_MEMBER_PLANS: (memberId) => ["team-members", "work", memberId, "plans"],

  // Every role, with what it may do and how many people have it
  ROLES: ["roles"],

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
  REPORT_POSTS: (from, to) => ["posts", "report", from, to],
  POST: (postId) => ["posts", "one", postId],
  CLIENT_POSTS: (clientId) => ["posts", "client", clientId],

  // PRODUCTION_PLAN also holds the contents of the plan
  PRODUCTION_PLANS: ["production-plans"],
  TODAYS_PLANS: ["production-plans", "today"],
  PRODUCTION_PLAN: (planId) => ["production-plans", "one", planId],
  CLIENT_PRODUCTION_PLANS: (clientId) => ["production-plans", "client", clientId],

  // SHOOT_BOOKINGS is every shoot of a client. TEAM_SHOOTS is one page of the list of the team.
  // The busy slots are the times that are taken, for the booking calendar
  SHOOT_BOOKINGS: ["shoot-bookings"],
  TEAM_SHOOTS: (filters, page) => ["shoot-bookings", "team", filters, page],
  TODAYS_SHOOTS: (day) => ["shoot-bookings", "today", day],
  SHOOT_BUSY_SLOTS: ["shoot-bookings", "busy-slots"],

  // What a guest with a share link sees. It belongs to no account, so it stays when someone signs out
  SHARED: ["shared"],
  SHARED_PROJECT: (token) => ["shared", "project", token],
  SHARED_PLAN: (token) => ["shared", "plan", token],
  INTAKE_FORM: (token) => ["shared", "form", token],

  // The member's notifications. The bell shows both counts, this one and the one of the approvals, as one number
  NOTIFICATIONS: ["notifications"],
  NOTIFICATIONS_LIST: ["notifications", "list"],
  NOTIFICATIONS_COUNT: ["notifications", "count"],

  // The posts that wait for the member's approval
  POST_APPROVALS: ["post-approvals"],
  POST_APPROVALS_LIST: ["post-approvals", "list"],
  POST_APPROVALS_COUNT: ["post-approvals", "count"],

  TODOS: ["todos"],

  // What the search in the header found for a text
  SEARCH: (term) => ["search", term],

  // CRM_SETTINGS also holds the values of all picklists
  CRM_SETTINGS: ["crm-settings"],
  ASSIGNMENT_RULES: ["assignment-rules"],
  CRM_PREFERENCES: ["crm-preferences"],
  AUDIT_LOG: (filters, page) => ["audit-log", filters, page],

  // LEAD_DUPLICATES holds the leads and clients with the same phone or email as in the lead form
  LEAD_SAVED_VIEWS: ["lead-saved-views"],
  LEAD_DUPLICATES: (contact, leadId) => ["lead-duplicates", contact, leadId],

  // LEADS is every list, page and number that is made from leads and their activities. LEAD also holds the timeline,
  // and FOLLOW_UPS the work of one day. CLIENT_SALES_HISTORY is on the page of the client that a lead became
  LEADS: ["leads"],
  LEADS_LIST: ["leads", "list"],
  LEAD: (leadId) => ["leads", "one", leadId],
  LEAD_MATCHING_CLIENTS: (leadId) => ["leads", "matching-clients", leadId],
  LEAD_ACTIVITIES: ["leads", "activities"],
  LEAD_MEETINGS: (filters, page) => ["leads", "meetings", filters, page],
  FOLLOW_UPS: (ownerId, date) => ["leads", "follow-ups", ownerId, date],
  CLIENT_SALES_HISTORY: (leadId) => ["leads", "sales-history", leadId],
  DELETED_LEADS: ["leads", "deleted"],
  LEADS_COUNTS: (range) => ["leads", "counts", range],
  OVERDUE_FOLLOW_UPS: ["leads", "overdue-follow-ups"],
  SALES_REPORT: (from, to) => ["leads", "sales-report", from, to],

  // One chat with Pulse for each campaign, ad set, ad, post or account
  ASSISTANT_CHAT: (chatScope) => ["assistant-chat", chatScope],
  ...TASK_QUERY_KEYS,
  ...RESULTS_QUERY_KEYS,
};
