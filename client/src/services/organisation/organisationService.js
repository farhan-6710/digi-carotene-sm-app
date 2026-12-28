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
