import axios from "axios";

import { API_URL } from "@/constants/API";

// Get all roles, Admin first, each with the number of people who have it
export async function fetchRoles() {
  const res = await axios({ url: API_URL.GET_ROLES.url, method: API_URL.GET_ROLES.type });
  return res.data;
}

// Add a role. data: { name, permissions }
export async function createRole(data) {
  const res = await axios({ url: API_URL.CREATE_ROLE.url, method: API_URL.CREATE_ROLE.type, data });
  return res.data;
}

// Change a role. data: { name, permissions }
export async function updateRole(id, data) {
  const res = await axios({ url: `${API_URL.UPDATE_ROLE.url}/${id}`, method: API_URL.UPDATE_ROLE.type, data });
  return res.data;
}

// Delete a role that nobody has
export async function deleteRole(id) {
  const res = await axios({ url: `${API_URL.DELETE_ROLE.url}/${id}`, method: API_URL.DELETE_ROLE.type });
  return res.data;
}
