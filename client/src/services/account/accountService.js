import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the profile, which says what portal the user may open, with their team role
export async function fetchProfile() {
  const res = await axios({ url: API_URL.GET_PROFILE.url, method: API_URL.GET_PROFILE.type });
  return res.data;
}

// Email a link to choose a new password
export async function requestPasswordReset(data) {
  const res = await axios({
    url: API_URL.REQUEST_PASSWORD_RESET.url,
    method: API_URL.REQUEST_PASSWORD_RESET.type,
    data,
  });
  return res.data;
}

// Set or change the password. Returns the updated user
export async function updatePassword(data) {
  const res = await axios({ url: API_URL.UPDATE_PASSWORD.url, method: API_URL.UPDATE_PASSWORD.type, data });
  return res.data;
}

// Remove the password login. Returns the updated user
export async function removePassword() {
  const res = await axios({ url: API_URL.REMOVE_PASSWORD.url, method: API_URL.REMOVE_PASSWORD.type });
  return res.data;
}
