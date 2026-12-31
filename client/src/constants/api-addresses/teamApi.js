import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// Addresses for team members and their roles
export const TEAM_API = {
  // Team members
  GET_TEAM_MEMBERS: { url: `${BASE}/team-members`, type: REQUEST_TYPE.GET },
  GET_ADMIN_TEAM_MEMBERS: { url: `${BASE}/team-members/admins`, type: REQUEST_TYPE.GET },
  GET_TEAM_MEMBER: { url: `${BASE}/team-members`, type: REQUEST_TYPE.GET },
  CREATE_TEAM_MEMBER: { url: `${BASE}/team-members`, type: REQUEST_TYPE.POST },
  INVITE_TEAM_MEMBER: { url: `${BASE}/team-members`, type: REQUEST_TYPE.POST },
  UPDATE_TEAM_MEMBER: { url: `${BASE}/team-members`, type: REQUEST_TYPE.PUT },
  DELETE_TEAM_MEMBER: { url: `${BASE}/team-members`, type: REQUEST_TYPE.DELETE },

  // Roles
  GET_ROLES: { url: `${BASE}/roles`, type: REQUEST_TYPE.GET },
  CREATE_ROLE: { url: `${BASE}/roles`, type: REQUEST_TYPE.POST },
  UPDATE_ROLE: { url: `${BASE}/roles`, type: REQUEST_TYPE.PUT },
  DELETE_ROLE: { url: `${BASE}/roles`, type: REQUEST_TYPE.DELETE },
};
