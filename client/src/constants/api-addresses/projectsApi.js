import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// Addresses for projects, who works on them, and share links
export const PROJECTS_API = {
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

  // Share links. Opening one needs no login
  GET_SHARED_PROJECT: { url: `${BASE}/share/projects`, type: REQUEST_TYPE.GET },
  GET_SHARED_PLAN: { url: `${BASE}/share/plans`, type: REQUEST_TYPE.GET },
  CREATE_PROJECT_SHARE_LINK: { url: `${BASE}/projects/sm`, type: REQUEST_TYPE.POST },
  CREATE_PLAN_SHARE_LINK: { url: `${BASE}/production-plans`, type: REQUEST_TYPE.POST },
};
