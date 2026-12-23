import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the project behind a share link with its posts. Null when the link is unknown
export async function fetchSharedProject(token) {
  try {
    const res = await axios({
      url: `${API_URL.GET_SHARED_PROJECT.url}/${encodeURIComponent(token)}`,
      method: API_URL.GET_SHARED_PROJECT.type,
    });
    return res.data;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

// Get the production plan behind a share link with its contents. Null when the link is unknown
export async function fetchSharedPlan(token) {
  try {
    const res = await axios({
      url: `${API_URL.GET_SHARED_PLAN.url}/${encodeURIComponent(token)}`,
      method: API_URL.GET_SHARED_PLAN.type,
    });
    return res.data;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

// Get the share token of a project. The server makes it the first time
export async function createProjectShareLink(projectId) {
  const res = await axios({
    url: `${API_URL.CREATE_PROJECT_SHARE_LINK.url}/${projectId}/share-link`,
    method: API_URL.CREATE_PROJECT_SHARE_LINK.type,
  });
  return res.data;
}

// Get the share token of a production plan. The server makes it the first time
export async function createPlanShareLink(planId) {
  const res = await axios({
    url: `${API_URL.CREATE_PLAN_SHARE_LINK.url}/${planId}/share-link`,
    method: API_URL.CREATE_PLAN_SHARE_LINK.type,
  });
  return res.data;
}
