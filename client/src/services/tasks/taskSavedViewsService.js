import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the member's own saved views and those that teammates share
export async function fetchTaskSavedViews() {
  const res = await axios({ url: API_URL.GET_TASK_SAVED_VIEWS.url, method: API_URL.GET_TASK_SAVED_VIEWS.type });
  return res.data;
}

// Save the filters of the task list under a name. data: { name, query, shared }
export async function createTaskSavedView(data) {
  const res = await axios({
    url: API_URL.CREATE_TASK_SAVED_VIEW.url,
    method: API_URL.CREATE_TASK_SAVED_VIEW.type,
    data,
  });
  return res.data;
}

// Delete a saved view
export async function deleteTaskSavedView(id) {
  const res = await axios({
    url: `${API_URL.DELETE_TASK_SAVED_VIEW.url}/${id}`,
    method: API_URL.DELETE_TASK_SAVED_VIEW.type,
  });
  return res.data;
}
