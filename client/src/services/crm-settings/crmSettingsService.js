import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the CRM settings and the values of all picklists: { settings, picklists }
export async function fetchCrmSettings() {
  const res = await axios({ url: API_URL.GET_CRM_SETTINGS.url, method: API_URL.GET_CRM_SETTINGS.type });
  return res.data;
}

// Change some of the settings. What is not in data stays as it is
export async function updateCrmSettings(data) {
  const res = await axios({ url: API_URL.UPDATE_CRM_SETTINGS.url, method: API_URL.UPDATE_CRM_SETTINGS.type, data });
  return res.data;
}

// Give the public form a new link. Answers all settings, and the old link stops working
export async function createFormLink() {
  const res = await axios({ url: API_URL.CREATE_FORM_LINK.url, method: API_URL.CREATE_FORM_LINK.type });
  return res.data;
}

// Add a value to a picklist: { type, label }
export async function createPicklistItem(data) {
  const res = await axios({ url: API_URL.CREATE_PICKLIST_ITEM.url, method: API_URL.CREATE_PICKLIST_ITEM.type, data });
  return res.data;
}

// Change a value of a picklist: { label }, { active } or { category }
export async function updatePicklistItem(id, data) {
  const res = await axios({
    url: `${API_URL.UPDATE_PICKLIST_ITEM.url}/${id}`,
    method: API_URL.UPDATE_PICKLIST_ITEM.type,
    data,
  });
  return res.data;
}

// Save the order of a picklist: { type, ids }
export async function updatePicklistOrder(data) {
  const res = await axios({ url: API_URL.UPDATE_PICKLIST_ORDER.url, method: API_URL.UPDATE_PICKLIST_ORDER.type, data });
  return res.data;
}
