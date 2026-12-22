import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the other projects of the signed-in user: all for an admin, else those they manage or work on
export async function fetchOtherProjectsScoped() {
  const res = await axios({ url: API_URL.GET_OTHER_PROJECTS.url, method: API_URL.GET_OTHER_PROJECTS.type });
  return res.data;
}

// Get the other projects of a client
export async function fetchOtherProjectsByClientId(clientId) {
  const res = await axios({
    url: API_URL.GET_OTHER_PROJECTS.url,
    method: API_URL.GET_OTHER_PROJECTS.type,
    params: { client_id: clientId },
  });
  return res.data;
}

// Get one project. Null when it does not exist or the user may not see it
export async function fetchOtherProjectById(id) {
  try {
    const res = await axios({ url: `${API_URL.GET_OTHER_PROJECT.url}/${id}`, method: API_URL.GET_OTHER_PROJECT.type });
    return res.data;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

// Get the ids of the projects that a member who is not an admin manages or works on
export async function fetchAssignedOtherProjectIds() {
  const projects = await fetchOtherProjectsScoped();
  return projects.map((project) => project.id);
}

// Add a project
export async function createOtherProject(data) {
  const res = await axios({ url: API_URL.CREATE_OTHER_PROJECT.url, method: API_URL.CREATE_OTHER_PROJECT.type, data });
  return res.data;
}

// Change a project
export async function updateOtherProject(id, data) {
  const res = await axios({
    url: `${API_URL.UPDATE_OTHER_PROJECT.url}/${id}`,
    method: API_URL.UPDATE_OTHER_PROJECT.type,
    data,
  });
  return res.data;
}

// Delete a project
export async function deleteOtherProject(id) {
  const res = await axios({ url: `${API_URL.DELETE_OTHER_PROJECT.url}/${id}`, method: API_URL.DELETE_OTHER_PROJECT.type });
  return res.data;
}

// Delete projects one by one. Stops at the first one that fails
export async function deleteOtherProjectsByIds(ids) {
  for (const id of new Set(ids)) await deleteOtherProject(id);
}
