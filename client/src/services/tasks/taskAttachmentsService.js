import axios from "axios";

import { API_URL } from "@/constants/API";

// Supabase Storage is not our server, so a file goes there without the login token that axios adds to every request
const storage = axios.create();

// Get the files of a task and of its comments, oldest first
export async function fetchTaskAttachments(taskId) {
  const res = await axios({
    url: `${API_URL.GET_TASK_ATTACHMENTS.url}/${taskId}/attachments`,
    method: API_URL.GET_TASK_ATTACHMENTS.type,
  });
  return res.data;
}

// Get a link that takes one file: { url, storage_path }. data: { file_name, size_bytes }
export async function createUploadLink(taskId, data) {
  const res = await axios({
    url: `${API_URL.CREATE_UPLOAD_LINK.url}/${taskId}/upload-link`,
    method: API_URL.CREATE_UPLOAD_LINK.type,
    data,
  });
  return res.data;
}

// Send a file straight to Supabase Storage, in the form that Supabase's own library uses
export async function sendFileToStorage(url, file) {
  const form = new FormData();
  form.append("cacheControl", "3600");
  form.append("", file);
  try {
    await storage.put(url, form);
  } catch (error) {
    console.error(`Sending a file to the storage failed: ${error.message}`);
    throw new Error(`Could not upload "${file.name}".`, { cause: error });
  }
}

// Add an uploaded file to a task, or to a comment with comment_id
export async function createTaskAttachment(taskId, data) {
  const res = await axios({
    url: `${API_URL.CREATE_TASK_ATTACHMENT.url}/${taskId}/attachments`,
    method: API_URL.CREATE_TASK_ATTACHMENT.type,
    data,
  });
  return res.data;
}

// Get a short-lived link to a file: { url }. params: { download: true } gives one that saves the file
export async function fetchAttachmentLink(attachmentId, params) {
  const res = await axios({
    url: `${API_URL.GET_ATTACHMENT_LINK.url}/${attachmentId}/link`,
    method: API_URL.GET_ATTACHMENT_LINK.type,
    params,
  });
  return res.data;
}

// Delete a file
export async function deleteTaskAttachment(attachmentId) {
  const res = await axios({
    url: `${API_URL.DELETE_TASK_ATTACHMENT.url}/${attachmentId}`,
    method: API_URL.DELETE_TASK_ATTACHMENT.type,
  });
  return res.data;
}
