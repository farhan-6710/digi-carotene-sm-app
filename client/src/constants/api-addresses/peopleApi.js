import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// Addresses for clients, team members and their roles
export const PEOPLE_API = {
  // Clients
  GET_CLIENTS: { url: `${BASE}/clients`, type: REQUEST_TYPE.GET },
  GET_CLIENT: { url: `${BASE}/clients`, type: REQUEST_TYPE.GET },
  GET_CLIENT_HISTORY: { url: `${BASE}/clients`, type: REQUEST_TYPE.GET },
  CREATE_CLIENT: { url: `${BASE}/clients`, type: REQUEST_TYPE.POST },
  INVITE_CLIENT: { url: `${BASE}/clients`, type: REQUEST_TYPE.POST },
  UPDATE_CLIENT: { url: `${BASE}/clients`, type: REQUEST_TYPE.PUT },
  DELETE_CLIENT: { url: `${BASE}/clients`, type: REQUEST_TYPE.DELETE },

  // Team members
  GET_TEAM_MEMBERS: { url: `${BASE}/team-members`, type: REQUEST_TYPE.GET },
  GET_ADMIN_TEAM_MEMBERS: { url: `${BASE}/team-members/admins`, type: REQUEST_TYPE.GET },
  GET_TEAM_MEMBER: { url: `${BASE}/team-members`, type: REQUEST_TYPE.GET },
  CREATE_TEAM_MEMBER: { url: `${BASE}/team-members`, type: REQUEST_TYPE.POST },
  UPDATE_TEAM_MEMBER: { url: `${BASE}/team-members`, type: REQUEST_TYPE.PUT },
  DELETE_TEAM_MEMBER: { url: `${BASE}/team-members`, type: REQUEST_TYPE.DELETE },

  // Roles
  GET_ROLES: { url: `${BASE}/roles`, type: REQUEST_TYPE.GET },
  CREATE_ROLE: { url: `${BASE}/roles`, type: REQUEST_TYPE.POST },
  UPDATE_ROLE: { url: `${BASE}/roles`, type: REQUEST_TYPE.PUT },
  DELETE_ROLE: { url: `${BASE}/roles`, type: REQUEST_TYPE.DELETE },
};
