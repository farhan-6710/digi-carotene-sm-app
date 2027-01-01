import axios from "axios";

import { API_URL } from "@/constants/API";

// Create an organisation. The signed-in person becomes its admin. data: { organisation_name, member_name }
export async function createOrganisation(data) {
  const res = await axios({ url: API_URL.CREATE_ORGANISATION.url, method: API_URL.CREATE_ORGANISATION.type, data });
  return res.data;
}

// Get the own organisation with its contact details
export async function fetchOrganisation() {
  const res = await axios({ url: API_URL.GET_ORGANISATION.url, method: API_URL.GET_ORGANISATION.type });
  return res.data;
}

// Change the name and contact details of the own organisation
export async function updateOrganisation(data) {
  const res = await axios({ url: API_URL.UPDATE_ORGANISATION.url, method: API_URL.UPDATE_ORGANISATION.type, data });
  return res.data;
}

// Delete the own organisation with everything in it. organisationName: its exact name, as it was typed
export async function deleteOrganisation(organisationName) {
  const res = await axios({
    url: API_URL.DELETE_ORGANISATION.url,
    method: API_URL.DELETE_ORGANISATION.type,
    data: { organisation_name: organisationName },
  });
  return res.data;
}

// Upload the logo, which replaces the last one. The body is the picture itself. Answers { logo_url }
export async function updateOrganisationLogo(file) {
  const res = await axios({
    url: API_URL.UPDATE_ORGANISATION_LOGO.url,
    method: API_URL.UPDATE_ORGANISATION_LOGO.type,
    data: file,
    headers: { "Content-Type": "application/octet-stream" },
  });
  return res.data;
}

// Remove the logo. Answers { logo_url: null }
export async function deleteOrganisationLogo() {
  const res = await axios({ url: API_URL.DELETE_ORGANISATION_LOGO.url, method: API_URL.DELETE_ORGANISATION_LOGO.type });
  return res.data;
}

// Get which keys are saved: { has_meta_key, has_google_ads_key, has_gemini_key }. The keys themselves never come back
export async function fetchOrganisationKeys() {
  const res = await axios({ url: API_URL.GET_ORGANISATION_KEYS.url, method: API_URL.GET_ORGANISATION_KEYS.type });
  return res.data;
}

// Save or remove one key. data: { meta_key }, { google_ads_key } or { gemini_key }, null removes it
export async function updateOrganisationKeys(data) {
  const res = await axios({
    url: API_URL.UPDATE_ORGANISATION_KEYS.url,
    method: API_URL.UPDATE_ORGANISATION_KEYS.type,
    data,
  });
  return res.data;
}
