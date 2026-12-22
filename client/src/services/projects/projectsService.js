import axios from "axios";

import { API_URL } from "@/constants/API";
import { seesAllProjects } from "@/utils/shared/rbac";

// Get the social media projects of the signed-in user: all for an admin, else those they manage or work on
export async function fetchProjectsScoped() {
  const res = await axios({ url: API_URL.GET_PROJECTS.url, method: API_URL.GET_PROJECTS.type });
  return res.data;
}

// Get every social media project the user may open, such as for the dashboard
export async function fetchProjects() {
  const res = await axios({
    url: API_URL.GET_PROJECTS.url,
    method: API_URL.GET_PROJECTS.type,
    params: { all: true },
  });
  return res.data;
}

// Get the social media projects of a client
export async function fetchProjectsByClientId(clientId) {
  const res = await axios({
    url: API_URL.GET_PROJECTS.url,
    method: API_URL.GET_PROJECTS.type,
    params: { client_id: clientId },
  });
  return res.data;
}

// Get one project. Null when it does not exist or the user may not see it
export async function fetchProjectById(id) {
  try {
    const res = await axios({ url: `${API_URL.GET_PROJECT.url}/${id}`, method: API_URL.GET_PROJECT.type });
    return res.data;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

// Get the ids of the projects that a member who is not an admin manages or works on
export async function fetchAssignedProjectIds() {
  const projects = await fetchProjectsScoped();
  return projects.map((project) => project.id);
}

// The ids of the projects whose posts a user may see. Null means all of them
export async function resolveScopedProjectIds(teamRole) {
  return seesAllProjects(teamRole) ? null : fetchAssignedProjectIds();
}

// Add a project
export async function createProject(data) {
  const res = await axios({ url: API_URL.CREATE_PROJECT.url, method: API_URL.CREATE_PROJECT.type, data });
  return res.data;
}

// Change a project
export async function updateProject(id, data) {
  const res = await axios({
    url: `${API_URL.UPDATE_PROJECT.url}/${id}`,
    method: API_URL.UPDATE_PROJECT.type,
    data,
  });
  return res.data;
}

// Change only the social links
export async function updateProjectSocials(id, socials) {
  const res = await axios({
    url: `${API_URL.UPDATE_PROJECT_SOCIALS.url}/${id}/socials`,
    method: API_URL.UPDATE_PROJECT_SOCIALS.type,
    data: { socials },
  });
  return res.data;
}

// Delete a project
export async function deleteProject(id) {
  const res = await axios({ url: `${API_URL.DELETE_PROJECT.url}/${id}`, method: API_URL.DELETE_PROJECT.type });
  return res.data;
}

// Delete projects one by one. Stops at the first one that fails
export async function deleteProjectsByIds(ids) {
  for (const id of new Set(ids)) await deleteProject(id);
}
