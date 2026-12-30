import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the signed-in member's own saved views: { id, name, query }
export async function fetchLeadSavedViews() {
  const res = await axios({ url: API_URL.GET_LEAD_SAVED_VIEWS.url, method: API_URL.GET_LEAD_SAVED_VIEWS.type });
  return res.data;
}

// Save the filters of the list under a name: { name, query }
export async function createLeadSavedView(data) {
  const res = await axios({ url: API_URL.CREATE_LEAD_SAVED_VIEW.url, method: API_URL.CREATE_LEAD_SAVED_VIEW.type, data });
  return res.data;
}

// Delete a saved view
export async function deleteLeadSavedView(id) {
  const res = await axios({ url: `${API_URL.DELETE_LEAD_SAVED_VIEW.url}/${id}`, method: API_URL.DELETE_LEAD_SAVED_VIEW.type });
  return res.data;
}
