import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the development projects of the signed-in user: all for an admin, else those they manage or work on
export async function fetchDevProjectsScoped() {
  const res = await axios({ url: API_URL.GET_DEV_PROJECTS.url, method: API_URL.GET_DEV_PROJECTS.type });
  return res.data;
}

// Get the development projects of a client
export async function fetchDevProjectsByClientId(clientId) {
  const res = await axios({
    url: API_URL.GET_DEV_PROJECTS.url,
    method: API_URL.GET_DEV_PROJECTS.type,
    params: { client_id: clientId },
  });
  return res.data;
}

// Get one project. Null when it does not exist or the user may not see it
export async function fetchDevProjectById(id) {
  try {
    const res = await axios({ url: `${API_URL.GET_DEV_PROJECT.url}/${id}`, method: API_URL.GET_DEV_PROJECT.type });
    return res.data;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

// Get the ids of the projects that a member who is not an admin manages or works on
export async function fetchAssignedDevProjectIds() {
  const projects = await fetchDevProjectsScoped();
  return projects.map((project) => project.id);
}

// Add a project
export async function createDevProject(data) {
  const res = await axios({ url: API_URL.CREATE_DEV_PROJECT.url, method: API_URL.CREATE_DEV_PROJECT.type, data });
  return res.data;
}

// Change a project
export async function updateDevProject(id, data) {
  const res = await axios({
    url: `${API_URL.UPDATE_DEV_PROJECT.url}/${id}`,
    method: API_URL.UPDATE_DEV_PROJECT.type,
    data,
  });
  return res.data;
}

// Delete a project
export async function deleteDevProject(id) {
  const res = await axios({ url: `${API_URL.DELETE_DEV_PROJECT.url}/${id}`, method: API_URL.DELETE_DEV_PROJECT.type });
  return res.data;
}

// Delete projects one by one. Stops at the first one that fails
export async function deleteDevProjectsByIds(ids) {
  for (const id of new Set(ids)) await deleteDevProject(id);
}
