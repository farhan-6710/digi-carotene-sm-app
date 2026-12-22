import axios from "axios";

import { API_URL } from "@/constants/API";

// Add content to a production plan
export async function createPlanContent(planId, data) {
  const res = await axios({
    url: `${API_URL.CREATE_PLAN_CONTENT.url}/${planId}/contents`,
    method: API_URL.CREATE_PLAN_CONTENT.type,
    data,
  });
  return res.data;
}

// Change content. A value that is not in data stays as it is
export async function updatePlanContent(id, data) {
  const res = await axios({
    url: `${API_URL.UPDATE_PLAN_CONTENT.url}/${id}`,
    method: API_URL.UPDATE_PLAN_CONTENT.type,
    data,
  });
  return res.data;
}

// Delete content
export async function deletePlanContent(id) {
  const res = await axios({
    url: `${API_URL.DELETE_PLAN_CONTENT.url}/${id}`,
    method: API_URL.DELETE_PLAN_CONTENT.type,
  });
  return res.data;
}

// Create a post in the postings calendar from content whose shoot is completed
export async function movePlanContentToPost(id, projectId) {
  const res = await axios({
    url: `${API_URL.MOVE_PLAN_CONTENT_TO_POST.url}/${id}/post`,
    method: API_URL.MOVE_PLAN_CONTENT_TO_POST.type,
    data: { project_id: projectId },
  });
  return res.data;
}
