import axios from "axios";

import { API_URL } from "@/constants/API";

// Get every lead the user may see, newest first
export async function fetchLeads() {
  const res = await axios({ url: API_URL.GET_LEADS.url, method: API_URL.GET_LEADS.type });
  return res.data;
}

// Get the deleted leads. Only admins see any
export async function fetchDeletedLeads() {
  const res = await axios({ url: `${API_URL.GET_LEADS.url}?deleted=1`, method: API_URL.GET_LEADS.type });
  return res.data;
}

// Get one lead with everything on its page. Null when it does not exist or the user may not see it
export async function fetchLead(id) {
  try {
    const res = await axios({ url: `${API_URL.GET_LEAD.url}/${id}`, method: API_URL.GET_LEAD.type });
    return res.data;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

// Get the stages and notes of a lead, for the page of the client it became: { stages, notes }
export async function fetchLeadHistory(id) {
  const res = await axios({ url: `${API_URL.GET_LEAD_HISTORY.url}/${id}/history`, method: API_URL.GET_LEAD_HISTORY.type });
  return res.data;
}

// Add a lead with its next follow-up and first note. Answers { id, name, not_saved }
export async function createLead(data) {
  const res = await axios({ url: API_URL.CREATE_LEAD.url, method: API_URL.CREATE_LEAD.type, data });
  return res.data;
}

// Change a lead and its next follow-up. Answers { id, name, not_saved }
export async function updateLead(id, data) {
  const res = await axios({ url: `${API_URL.UPDATE_LEAD.url}/${id}`, method: API_URL.UPDATE_LEAD.type, data });
  return res.data;
}

// Move a lead to another stage: { stage } with a lost reason or deal value when the stage needs it. Answers the lead
export async function updateLeadStage(id, data) {
  const res = await axios({
    url: `${API_URL.UPDATE_LEAD_STAGE.url}/${id}/stage`,
    method: API_URL.UPDATE_LEAD_STAGE.type,
    data,
  });
  return res.data;
}

// Give a lead another owner
export async function updateLeadOwner(id, ownerId) {
  const res = await axios({
    url: `${API_URL.UPDATE_LEAD_OWNER.url}/${id}/owner`,
    method: API_URL.UPDATE_LEAD_OWNER.type,
    data: { owner_id: ownerId },
  });
  return res.data;
}

// Give a lead a star, or take it away. Only the signed-in member sees it
export async function updateLeadStar(id, isStarred) {
  const res = await axios({
    url: `${API_URL.UPDATE_LEAD_STAR.url}/${id}/star`,
    method: API_URL.UPDATE_LEAD_STAR.type,
    data: { is_starred: isStarred },
  });
  return res.data;
}

// Do one thing with many leads: { ids, action, value }. Answers how many changed: { changed }
export async function updateLeadsInBulk(data) {
  const res = await axios({ url: API_URL.UPDATE_LEADS_IN_BULK.url, method: API_URL.UPDATE_LEADS_IN_BULK.type, data });
  return res.data;
}

// Find the leads and clients with this { phone, phone_country, email }
export async function findLeadDuplicates(data) {
  const res = await axios({ url: API_URL.FIND_LEAD_DUPLICATES.url, method: API_URL.FIND_LEAD_DUPLICATES.type, data });
  return res.data;
}

// Merge another lead into this one: { survivor_id, other_id, fields }
export async function mergeLeads(data) {
  const res = await axios({ url: API_URL.MERGE_LEADS.url, method: API_URL.MERGE_LEADS.type, data });
  return res.data;
}
