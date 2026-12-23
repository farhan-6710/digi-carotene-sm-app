import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the Instagram and Facebook accounts the user may see, or only those of one client
export async function fetchOrganicAccounts(clientId) {
  const res = await axios({
    url: API_URL.GET_ORGANIC_ACCOUNTS.url,
    method: API_URL.GET_ORGANIC_ACCOUNTS.type,
    params: { client_id: clientId },
  });
  return res.data;
}

// Change an Instagram or Facebook account
export async function updateOrganicAccount(id, data) {
  const res = await axios({
    url: `${API_URL.UPDATE_ORGANIC_ACCOUNT.url}/${id}`,
    method: API_URL.UPDATE_ORGANIC_ACCOUNT.type,
    data,
  });
  return res.data;
}

// Remove an Instagram or Facebook account and its stored numbers
export async function deleteOrganicAccount(id) {
  const res = await axios({
    url: `${API_URL.DELETE_ORGANIC_ACCOUNT.url}/${id}`,
    method: API_URL.DELETE_ORGANIC_ACCOUNT.type,
  });
  return res.data;
}

// Get the Meta and Google ad accounts the user may see, or only those of one client
export async function fetchAdAccounts(clientId) {
  const res = await axios({
    url: API_URL.GET_AD_ACCOUNTS.url,
    method: API_URL.GET_AD_ACCOUNTS.type,
    params: { client_id: clientId },
  });
  return res.data;
}

// Change an ad account
export async function updateAdAccount(id, data) {
  const res = await axios({
    url: `${API_URL.UPDATE_AD_ACCOUNT.url}/${id}`,
    method: API_URL.UPDATE_AD_ACCOUNT.type,
    data,
  });
  return res.data;
}

// Remove an ad account and its stored numbers
export async function deleteAdAccount(id) {
  const res = await axios({
    url: `${API_URL.DELETE_AD_ACCOUNT.url}/${id}`,
    method: API_URL.DELETE_AD_ACCOUNT.type,
  });
  return res.data;
}
