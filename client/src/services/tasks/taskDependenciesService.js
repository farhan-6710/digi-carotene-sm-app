import axios from "axios";

import { API_URL } from "@/constants/API";

// Get what blocks a task and what it blocks: { blocked_by, blocking }, each a list of { id, task }
export async function fetchTaskDependencies(taskId) {
  const res = await axios({
    url: `${API_URL.GET_TASK_DEPENDENCIES.url}/${taskId}/dependencies`,
    method: API_URL.GET_TASK_DEPENDENCIES.type,
  });
  return res.data;
}

// Make a task wait for another one. data: { depends_on_id }
export async function addTaskDependency(taskId, data) {
  const res = await axios({
    url: `${API_URL.ADD_TASK_DEPENDENCY.url}/${taskId}/dependencies`,
    method: API_URL.ADD_TASK_DEPENDENCY.type,
    data,
  });
  return res.data;
}

// Remove a link between two tasks
export async function deleteTaskDependency(id) {
  const res = await axios({
    url: `${API_URL.DELETE_TASK_DEPENDENCY.url}/${id}`,
    method: API_URL.DELETE_TASK_DEPENDENCY.type,
  });
  return res.data;
}
