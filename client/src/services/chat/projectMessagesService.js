import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the messages of a social media project, oldest first
export async function fetchProjectMessages(projectId) {
  const res = await axios({
    url: API_URL.GET_PROJECT_MESSAGES.url,
    method: API_URL.GET_PROJECT_MESSAGES.type,
    params: { project_id: projectId },
  });
  return res.data;
}

// Write a message. The server takes the author from the login
export async function createProjectMessage(data) {
  const res = await axios({
    url: API_URL.CREATE_PROJECT_MESSAGE.url,
    method: API_URL.CREATE_PROJECT_MESSAGE.type,
    data,
  });
  return res.data;
}

// Change the text and the mentions of a message
export async function updateProjectMessage(messageId, data) {
  const res = await axios({
    url: `${API_URL.UPDATE_PROJECT_MESSAGE.url}/${messageId}`,
    method: API_URL.UPDATE_PROJECT_MESSAGE.type,
    data,
  });
  return res.data;
}

// Delete a message
export async function deleteProjectMessage(messageId) {
  const res = await axios({
    url: `${API_URL.DELETE_PROJECT_MESSAGE.url}/${messageId}`,
    method: API_URL.DELETE_PROJECT_MESSAGE.type,
  });
  return res.data;
}
