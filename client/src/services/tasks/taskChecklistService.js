import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the member's own checklist items of a task
export async function fetchChecklist(taskId) {
  const res = await axios({
    url: `${API_URL.GET_CHECKLIST.url}/${taskId}/checklist`,
    method: API_URL.GET_CHECKLIST.type,
  });
  return res.data;
}

// Add an item. data: { title, sort_order }
export async function createChecklistItem(taskId, data) {
  const res = await axios({
    url: `${API_URL.CREATE_CHECKLIST_ITEM.url}/${taskId}/checklist`,
    method: API_URL.CREATE_CHECKLIST_ITEM.type,
    data,
  });
  return res.data;
}

// Rename, tick or move an item. data: { title, is_done, sort_order }. Only what is in data changes
export async function updateChecklistItem(id, data) {
  const res = await axios({
    url: `${API_URL.UPDATE_CHECKLIST_ITEM.url}/${id}`,
    method: API_URL.UPDATE_CHECKLIST_ITEM.type,
    data,
  });
  return res.data;
}

// Delete an item
export async function deleteChecklistItem(id) {
  const res = await axios({
    url: `${API_URL.DELETE_CHECKLIST_ITEM.url}/${id}`,
    method: API_URL.DELETE_CHECKLIST_ITEM.type,
  });
  return res.data;
}

// Turn an item into a subtask. The answer says in item_removed if the item itself is gone
export async function turnItemIntoSubtask(id) {
  const res = await axios({
    url: `${API_URL.TURN_ITEM_INTO_SUBTASK.url}/${id}/subtask`,
    method: API_URL.TURN_ITEM_INTO_SUBTASK.type,
  });
  return res.data;
}
