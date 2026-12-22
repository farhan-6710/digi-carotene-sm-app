import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the clients that look like this lead: [{ id, client_name }]
export async function fetchMatchingClients(leadId) {
  const res = await axios({
    url: `${API_URL.GET_MATCHING_CLIENTS.url}/${leadId}/matching-clients`,
    method: API_URL.GET_MATCHING_CLIENTS.type,
  });
  return res.data;
}

// Turn a lead into a client: { existing_client_id, client, project, invite, redirect_to }.
// Answers { client_id, invite_failed }
export async function convertLead(leadId, data) {
  const res = await axios({ url: `${API_URL.CONVERT_LEAD.url}/${leadId}/client`, method: API_URL.CONVERT_LEAD.type, data });
  return res.data;
}
