import axios from "axios";

import { API_URL } from "@/constants/API";

// Get all clients the user may see
export async function fetchClients() {
  const res = await axios({ url: API_URL.GET_CLIENTS.url, method: API_URL.GET_CLIENTS.type });
  return res.data;
}

// Get one client. Null when it does not exist or the user may not see it
export async function fetchClient(id) {
  try {
    const res = await axios({ url: `${API_URL.GET_CLIENT.url}/${id}`, method: API_URL.GET_CLIENT.type });
    return res.data;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

// Get who changed what on a client, newest first
export async function fetchClientHistory(id) {
  const res = await axios({
    url: `${API_URL.GET_CLIENT_HISTORY.url}/${id}/history`,
    method: API_URL.GET_CLIENT_HISTORY.type,
  });
  return res.data;
}

// Add a client
export async function createClient(data) {
  const res = await axios({ url: API_URL.CREATE_CLIENT.url, method: API_URL.CREATE_CLIENT.type, data });
  return res.data;
}

// Change a client
export async function updateClient(id, data) {
  const res = await axios({ url: `${API_URL.UPDATE_CLIENT.url}/${id}`, method: API_URL.UPDATE_CLIENT.type, data });
  return res.data;
}

// Email a client a sign-in link for the portal: { redirect_to }
export async function inviteClient(id, data) {
  const res = await axios({
    url: `${API_URL.INVITE_CLIENT.url}/${id}/invite`,
    method: API_URL.INVITE_CLIENT.type,
    data,
  });
  return res.data;
}

// Delete a client
export async function deleteClient(id) {
  const res = await axios({ url: `${API_URL.DELETE_CLIENT.url}/${id}`, method: API_URL.DELETE_CLIENT.type });
  return res.data;
}

// Delete clients one by one. Stops at the first one that fails
export async function deleteClientsByIds(ids) {
  for (const id of new Set(ids)) await deleteClient(id);
}
