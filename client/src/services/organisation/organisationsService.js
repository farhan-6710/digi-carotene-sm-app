import axios from "axios";

import { API_URL } from "@/constants/API";

// Get all organisations with their number of people and clients. Only the owner of the app gets them
export async function fetchOrganisations() {
  const res = await axios({ url: API_URL.GET_ORGANISATIONS.url, method: API_URL.GET_ORGANISATIONS.type });
  return res.data;
}

// Pause or open an organisation. data: { is_active }
export async function updateOrganisationStatus(id, data) {
  const res = await axios({
    url: `${API_URL.UPDATE_ORGANISATION_STATUS.url}/${id}/status`,
    method: API_URL.UPDATE_ORGANISATION_STATUS.type,
    data,
  });
  return res.data;
}
