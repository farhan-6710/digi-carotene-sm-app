import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the tasks of the All tasks page: the ones the signed-in member works with, without subtasks
export async function fetchTasks() {
  const res = await axios({ url: API_URL.GET_TASKS.url, method: API_URL.GET_TASKS.type });
  return res.data;
}

// Get the tasks of one project of any kind that the signed-in member may open, without subtasks
export async function fetchProjectTasks(projectId) {
  const res = await axios({
    url: API_URL.GET_TASKS.url,
    method: API_URL.GET_TASKS.type,
    params: { project_id: projectId },
  });
  return res.data;
}

// Get the member's own tasks and subtasks. params: { member_id } gets those of a teammate
export async function fetchMyTasks(params) {
  const res = await axios({ url: API_URL.GET_MY_TASKS.url, method: API_URL.GET_MY_TASKS.type, params });
  return res.data;
}

// Get the open tasks and subtasks for the Dashboard: assigned to the member, to review, or followed
export async function fetchNeedsAttention() {
  const res = await axios({ url: API_URL.GET_NEEDS_ATTENTION.url, method: API_URL.GET_NEEDS_ATTENTION.type });
  return res.data;
}

// Create a task. Its people get a notification
export async function createTask(data) {
  const res = await axios({ url: API_URL.CREATE_TASK.url, method: API_URL.CREATE_TASK.type, data });
  return res.data;
}

// Create a subtask under a task
export async function createSubtask(taskId, data) {
  const res = await axios({
    url: `${API_URL.CREATE_SUBTASK.url}/${taskId}/subtasks`,
    method: API_URL.CREATE_SUBTASK.type,
    data,
  });
  return res.data;
}

// Copy a task with its subtasks
export async function copyTask(id) {
  const res = await axios({ url: `${API_URL.COPY_TASK.url}/${id}/copy`, method: API_URL.COPY_TASK.type });
  return res.data;
}

// Change a task or subtask. Only what is in data changes. With a version, a task that someone else changed is left alone
export async function updateTask(id, data) {
  const res = await axios({ url: `${API_URL.UPDATE_TASK.url}/${id}`, method: API_URL.UPDATE_TASK.type, data });
  return res.data;
}

// Change the status. data: { action, note, reviewer_id, override }
export async function updateTaskStatus(id, data) {
  const res = await axios({
    url: `${API_URL.UPDATE_TASK_STATUS.url}/${id}/status`,
    method: API_URL.UPDATE_TASK_STATUS.type,
    data,
  });
  return res.data;
}

// Change when a task is due. data: { due_at, due_has_time, reason }
export async function updateTaskDue(id, data) {
  const res = await axios({
    url: `${API_URL.UPDATE_TASK_DUE.url}/${id}/due`,
    method: API_URL.UPDATE_TASK_DUE.type,
    data,
  });
  return res.data;
}

// Change many tasks at once. data: { ids, action, values }. The answer says for each task if it worked
export async function updateTasksInBulk(data) {
  const res = await axios({ url: API_URL.UPDATE_TASKS_IN_BULK.url, method: API_URL.UPDATE_TASKS_IN_BULK.type, data });
  return res.data;
}

// Delete a task or subtask
export async function deleteTask(id) {
  const res = await axios({ url: `${API_URL.DELETE_TASK.url}/${id}`, method: API_URL.DELETE_TASK.type });
  return res.data;
}

// Delete several tasks
export async function deleteTasks(ids) {
  const res = await axios({ url: API_URL.DELETE_TASKS.url, method: API_URL.DELETE_TASKS.type, data: { ids } });
  return res.data;
}
