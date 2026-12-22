import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the signed-in member's own CRM preferences: { lead_columns, new_lead_assigned }
export async function fetchCrmPreferences() {
  const res = await axios({ url: API_URL.GET_CRM_PREFERENCES.url, method: API_URL.GET_CRM_PREFERENCES.type });
  return res.data;
}

// Change some of the preferences. What is not in data stays as it is
export async function updateCrmPreferences(data) {
  const res = await axios({
    url: API_URL.UPDATE_CRM_PREFERENCES.url,
    method: API_URL.UPDATE_CRM_PREFERENCES.type,
    data,
  });
  return res.data;
}
