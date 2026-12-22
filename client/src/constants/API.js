import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// The address and method of every request to our server
export const API_URL = {
  // Login
  LOGIN: { url: `${BASE}/auth/login`, type: REQUEST_TYPE.POST },
  SIGNUP: { url: `${BASE}/auth/signup`, type: REQUEST_TYPE.POST },
  START_GOOGLE_LOGIN: { url: `${BASE}/auth/google`, type: REQUEST_TYPE.POST },
  EXCHANGE_CODE: { url: `${BASE}/auth/exchange`, type: REQUEST_TYPE.POST },
  REFRESH_SESSION: { url: `${BASE}/auth/refresh`, type: REQUEST_TYPE.POST },
  LOGOUT: { url: `${BASE}/auth/logout`, type: REQUEST_TYPE.POST },
  GET_USER: { url: `${BASE}/auth/user`, type: REQUEST_TYPE.GET },
  SEND_INVITE: { url: `${BASE}/auth/invite`, type: REQUEST_TYPE.POST },

  // Password
  REQUEST_PASSWORD_RESET: { url: `${BASE}/auth/password-reset`, type: REQUEST_TYPE.POST },
  UPDATE_PASSWORD: { url: `${BASE}/auth/password`, type: REQUEST_TYPE.PUT },
  REMOVE_PASSWORD: { url: `${BASE}/auth/password`, type: REQUEST_TYPE.DELETE },

  // Profile
  GET_PROFILE: { url: `${BASE}/profile`, type: REQUEST_TYPE.GET },

  // Clients
  GET_CLIENTS: { url: `${BASE}/clients`, type: REQUEST_TYPE.GET },
  GET_CLIENT: { url: `${BASE}/clients`, type: REQUEST_TYPE.GET },
  GET_CLIENT_HISTORY: { url: `${BASE}/clients`, type: REQUEST_TYPE.GET },
  CREATE_CLIENT: { url: `${BASE}/clients`, type: REQUEST_TYPE.POST },
  UPDATE_CLIENT: { url: `${BASE}/clients`, type: REQUEST_TYPE.PUT },
  DELETE_CLIENT: { url: `${BASE}/clients`, type: REQUEST_TYPE.DELETE },

  // Team members
  GET_TEAM_MEMBERS: { url: `${BASE}/team-members`, type: REQUEST_TYPE.GET },
  GET_ADMIN_TEAM_MEMBERS: { url: `${BASE}/team-members/admins`, type: REQUEST_TYPE.GET },
  GET_TEAM_MEMBER: { url: `${BASE}/team-members`, type: REQUEST_TYPE.GET },
  CREATE_TEAM_MEMBER: { url: `${BASE}/team-members`, type: REQUEST_TYPE.POST },
  UPDATE_TEAM_MEMBER: { url: `${BASE}/team-members`, type: REQUEST_TYPE.PUT },
  DELETE_TEAM_MEMBER: { url: `${BASE}/team-members`, type: REQUEST_TYPE.DELETE },

  // Social media projects
  GET_PROJECTS: { url: `${BASE}/projects/sm`, type: REQUEST_TYPE.GET },
  GET_PROJECT: { url: `${BASE}/projects/sm`, type: REQUEST_TYPE.GET },
  CREATE_PROJECT: { url: `${BASE}/projects/sm`, type: REQUEST_TYPE.POST },
  UPDATE_PROJECT: { url: `${BASE}/projects/sm`, type: REQUEST_TYPE.PUT },
  UPDATE_PROJECT_SOCIALS: { url: `${BASE}/projects/sm`, type: REQUEST_TYPE.PUT },
  DELETE_PROJECT: { url: `${BASE}/projects/sm`, type: REQUEST_TYPE.DELETE },

  // Development projects
  GET_DEV_PROJECTS: { url: `${BASE}/projects/dev`, type: REQUEST_TYPE.GET },
  GET_DEV_PROJECT: { url: `${BASE}/projects/dev`, type: REQUEST_TYPE.GET },
  CREATE_DEV_PROJECT: { url: `${BASE}/projects/dev`, type: REQUEST_TYPE.POST },
  UPDATE_DEV_PROJECT: { url: `${BASE}/projects/dev`, type: REQUEST_TYPE.PUT },
  DELETE_DEV_PROJECT: { url: `${BASE}/projects/dev`, type: REQUEST_TYPE.DELETE },

  // Other projects
  GET_OTHER_PROJECTS: { url: `${BASE}/projects/other`, type: REQUEST_TYPE.GET },
  GET_OTHER_PROJECT: { url: `${BASE}/projects/other`, type: REQUEST_TYPE.GET },
  CREATE_OTHER_PROJECT: { url: `${BASE}/projects/other`, type: REQUEST_TYPE.POST },
  UPDATE_OTHER_PROJECT: { url: `${BASE}/projects/other`, type: REQUEST_TYPE.PUT },
  DELETE_OTHER_PROJECT: { url: `${BASE}/projects/other`, type: REQUEST_TYPE.DELETE },

  // Who works on which project
  GET_TEAM_MEMBER_PROJECTS: { url: `${BASE}/team-members`, type: REQUEST_TYPE.GET },
  CREATE_PROJECT_ASSIGNMENT: { url: `${BASE}/projects`, type: REQUEST_TYPE.POST },
  END_PROJECT_ASSIGNMENT: { url: `${BASE}/projects`, type: REQUEST_TYPE.DELETE },

  // Social media posts
  GET_POSTS: { url: `${BASE}/posts`, type: REQUEST_TYPE.GET },
  GET_POST: { url: `${BASE}/posts`, type: REQUEST_TYPE.GET },
  CREATE_POST: { url: `${BASE}/posts`, type: REQUEST_TYPE.POST },
  UPDATE_POST: { url: `${BASE}/posts`, type: REQUEST_TYPE.PUT },
  UPDATE_POST_STATUS: { url: `${BASE}/posts`, type: REQUEST_TYPE.PUT },
  DELETE_POST: { url: `${BASE}/posts`, type: REQUEST_TYPE.DELETE },

  // Posts that wait for approval
  GET_POST_APPROVALS: { url: `${BASE}/post-approvals`, type: REQUEST_TYPE.GET },
  GET_POST_APPROVALS_COUNT: { url: `${BASE}/post-approvals/count`, type: REQUEST_TYPE.GET },
  REVIEW_POST_APPROVAL: { url: `${BASE}/post-approvals`, type: REQUEST_TYPE.PUT },

  // Production plans, their contents and who works on them
  GET_PRODUCTION_PLANS: { url: `${BASE}/production-plans`, type: REQUEST_TYPE.GET },
  GET_PRODUCTION_PLAN: { url: `${BASE}/production-plans`, type: REQUEST_TYPE.GET },
  CREATE_PRODUCTION_PLAN: { url: `${BASE}/production-plans`, type: REQUEST_TYPE.POST },
  UPDATE_PRODUCTION_PLAN: { url: `${BASE}/production-plans`, type: REQUEST_TYPE.PUT },
  DELETE_PRODUCTION_PLAN: { url: `${BASE}/production-plans`, type: REQUEST_TYPE.DELETE },
  CREATE_PLAN_CONTENT: { url: `${BASE}/production-plans`, type: REQUEST_TYPE.POST },
  UPDATE_PLAN_CONTENT: { url: `${BASE}/production-plans/contents`, type: REQUEST_TYPE.PUT },
  DELETE_PLAN_CONTENT: { url: `${BASE}/production-plans/contents`, type: REQUEST_TYPE.DELETE },
  MOVE_PLAN_CONTENT_TO_POST: { url: `${BASE}/production-plans/contents`, type: REQUEST_TYPE.POST },
  GET_TEAM_MEMBER_PLANS: { url: `${BASE}/team-members`, type: REQUEST_TYPE.GET },
  CREATE_PLAN_ASSIGNMENT: { url: `${BASE}/production-plans/assignments`, type: REQUEST_TYPE.POST },
  END_PLAN_ASSIGNMENT: { url: `${BASE}/production-plans/assignments`, type: REQUEST_TYPE.DELETE },

  // Shoot bookings
  GET_SHOOT_BOOKINGS: { url: `${BASE}/shoot-bookings`, type: REQUEST_TYPE.GET },
  GET_SHOOT_BUSY_SLOTS: { url: `${BASE}/shoot-bookings/busy-slots`, type: REQUEST_TYPE.GET },
  CREATE_SHOOT_BOOKING: { url: `${BASE}/shoot-bookings`, type: REQUEST_TYPE.POST },
  UPDATE_SHOOT_BOOKING: { url: `${BASE}/shoot-bookings`, type: REQUEST_TYPE.PUT },
  UPDATE_SHOOT_BOOKING_STATUS: { url: `${BASE}/shoot-bookings`, type: REQUEST_TYPE.PUT },
  DELETE_SHOOT_BOOKING: { url: `${BASE}/shoot-bookings`, type: REQUEST_TYPE.DELETE },

  // Share links. Opening one needs no login
  GET_SHARED_PROJECT: { url: `${BASE}/share/projects`, type: REQUEST_TYPE.GET },
  GET_SHARED_PLAN: { url: `${BASE}/share/plans`, type: REQUEST_TYPE.GET },
  CREATE_PROJECT_SHARE_LINK: { url: `${BASE}/projects/sm`, type: REQUEST_TYPE.POST },
  CREATE_PLAN_SHARE_LINK: { url: `${BASE}/production-plans`, type: REQUEST_TYPE.POST },

  // Notifications
  GET_NOTIFICATIONS: { url: `${BASE}/notifications`, type: REQUEST_TYPE.GET },
  GET_NOTIFICATIONS_COUNT: { url: `${BASE}/notifications/count`, type: REQUEST_TYPE.GET },
  CREATE_NOTIFICATIONS: { url: `${BASE}/notifications`, type: REQUEST_TYPE.POST },
  MARK_NOTIFICATION_READ: { url: `${BASE}/notifications`, type: REQUEST_TYPE.PUT },

  // To-dos
  GET_TODOS: { url: `${BASE}/todos`, type: REQUEST_TYPE.GET },
  CREATE_TODO: { url: `${BASE}/todos`, type: REQUEST_TYPE.POST },
  UPDATE_TODO: { url: `${BASE}/todos`, type: REQUEST_TYPE.PUT },
  DELETE_TODO: { url: `${BASE}/todos`, type: REQUEST_TYPE.DELETE },
};
