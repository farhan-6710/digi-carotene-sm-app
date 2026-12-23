import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the comments of a task, oldest first. A deleted one comes without its text
export async function fetchTaskComments(taskId) {
  const res = await axios({
    url: `${API_URL.GET_TASK_COMMENTS.url}/${taskId}/comments`,
    method: API_URL.GET_TASK_COMMENTS.type,
  });
  return res.data;
}

// Write a comment, or a reply with parent_comment_id. The server takes the author from the login
export async function createTaskComment(taskId, data) {
  const res = await axios({
    url: `${API_URL.CREATE_TASK_COMMENT.url}/${taskId}/comments`,
    method: API_URL.CREATE_TASK_COMMENT.type,
    data,
  });
  return res.data;
}

// Change the text and the mentions of a comment
export async function updateTaskComment(commentId, data) {
  const res = await axios({
    url: `${API_URL.UPDATE_TASK_COMMENT.url}/${commentId}`,
    method: API_URL.UPDATE_TASK_COMMENT.type,
    data,
  });
  return res.data;
}

// Delete a comment. Its replies stay
export async function deleteTaskComment(commentId) {
  const res = await axios({
    url: `${API_URL.DELETE_TASK_COMMENT.url}/${commentId}`,
    method: API_URL.DELETE_TASK_COMMENT.type,
  });
  return res.data;
}

// Get how many comments the member has not read: { task id: number }, without tasks that have none
export async function fetchUnreadCounts(taskIds) {
  const res = await axios({
    url: API_URL.GET_UNREAD_COUNTS.url,
    method: API_URL.GET_UNREAD_COUNTS.type,
    data: { ids: taskIds },
  });
  return res.data;
}

// Get when the member last read the comments of a task: { last_read_at }, null when never
export async function fetchLastRead(taskId) {
  const res = await axios({
    url: `${API_URL.GET_LAST_READ.url}/${taskId}/last-read`,
    method: API_URL.GET_LAST_READ.type,
  });
  return res.data;
}

// Mark the comments of a task as read
export async function markCommentsRead(taskId) {
  const res = await axios({
    url: `${API_URL.MARK_COMMENTS_READ.url}/${taskId}/last-read`,
    method: API_URL.MARK_COMMENTS_READ.type,
  });
  return res.data;
}
