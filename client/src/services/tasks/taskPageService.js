import axios from "axios";

import { API_URL } from "@/constants/API";

// Get one task or subtask by its id or key, such as DC-12. A subtask comes with the id and title of its parent.
// Null when it does not exist or the user may not see it
export async function fetchTask(idOrKey) {
  try {
    const res = await axios({
      url: `${API_URL.GET_TASK.url}/${encodeURIComponent(idOrKey)}`,
      method: API_URL.GET_TASK.type,
    });
    return res.data;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

// Get the subtasks of a task, oldest first
export async function fetchSubtasks(taskId) {
  const res = await axios({ url: `${API_URL.GET_SUBTASKS.url}/${taskId}/subtasks`, method: API_URL.GET_SUBTASKS.type });
  return res.data;
}

// Get what happened to a task, the newest first
export async function fetchTaskActivity(taskId) {
  const res = await axios({
    url: `${API_URL.GET_TASK_ACTIVITY.url}/${taskId}/activity`,
    method: API_URL.GET_TASK_ACTIVITY.type,
  });
  return res.data;
}

// Get the title and status of the tasks with these keys. Unknown and hidden ones are left out
export async function findTasksByKey(keys) {
  const res = await axios({ url: API_URL.FIND_TASKS_BY_KEY.url, method: API_URL.FIND_TASKS_BY_KEY.type, data: { keys } });
  return res.data;
}

// Get the tasks of the signed-in client, without subtasks
export async function fetchClientTasks() {
  const res = await axios({ url: API_URL.GET_CLIENT_TASKS.url, method: API_URL.GET_CLIENT_TASKS.type });
  return res.data;
}
