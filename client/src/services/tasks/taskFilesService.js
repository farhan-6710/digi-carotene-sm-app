import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the files of a task, the newest first, and the limits for new ones: { files, limits }
export async function fetchTaskFiles(taskId) {
  const res = await axios({ url: `${API_URL.GET_TASK_FILES.url}/${taskId}/files`, method: API_URL.GET_TASK_FILES.type });
  return res.data;
}

// Add a file to a task. The body is the file itself, so its name goes in a header
export async function createTaskFile(taskId, file) {
  const res = await axios({
    url: `${API_URL.CREATE_TASK_FILE.url}/${taskId}/files`,
    method: API_URL.CREATE_TASK_FILE.type,
    data: file,
    headers: { "Content-Type": "application/octet-stream", "X-File-Name": encodeURIComponent(file.name) },
  });
  return res.data;
}

// Get the links to a file: { view_url, download_url }. They work for a few minutes
export async function fetchTaskFileLinks(fileId) {
  const res = await axios({
    url: `${API_URL.GET_TASK_FILE_LINKS.url}/${fileId}/links`,
    method: API_URL.GET_TASK_FILE_LINKS.type,
  });
  return res.data;
}

// Delete a file
export async function deleteTaskFile(fileId) {
  const res = await axios({ url: `${API_URL.DELETE_TASK_FILE.url}/${fileId}`, method: API_URL.DELETE_TASK_FILE.type });
  return res.data;
}
