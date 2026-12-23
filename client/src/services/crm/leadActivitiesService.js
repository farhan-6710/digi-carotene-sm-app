import axios from "axios";

import { API_URL } from "@/constants/API";

// Add a note to a lead
export async function createLeadNote(leadId, body) {
  const res = await axios({
    url: `${API_URL.CREATE_LEAD_NOTE.url}/${leadId}/notes`,
    method: API_URL.CREATE_LEAD_NOTE.type,
    data: { body },
  });
  return res.data;
}

// Save a call that just happened: { outcome, duration_minutes, note, owner_id }
export async function createLeadCall(leadId, data) {
  const res = await axios({
    url: `${API_URL.CREATE_LEAD_CALL.url}/${leadId}/calls`,
    method: API_URL.CREATE_LEAD_CALL.type,
    data,
  });
  return res.data;
}

// Add a task: { title, eta_date, eta_time, priority, owner_id }
export async function createLeadTask(leadId, data) {
  const res = await axios({
    url: `${API_URL.CREATE_LEAD_TASK.url}/${leadId}/tasks`,
    method: API_URL.CREATE_LEAD_TASK.type,
    data,
  });
  return res.data;
}

// Change a note. Only the author and admins may
export async function updateLeadNote(id, body) {
  const res = await axios({
    url: `${API_URL.UPDATE_LEAD_NOTE.url}/${id}`,
    method: API_URL.UPDATE_LEAD_NOTE.type,
    data: { body },
  });
  return res.data;
}

// Delete a note. Only the author and admins may
export async function deleteLeadNote(id) {
  const res = await axios({ url: `${API_URL.DELETE_LEAD_NOTE.url}/${id}`, method: API_URL.DELETE_LEAD_NOTE.type });
  return res.data;
}

// Set the next follow-up of a lead: { date, time, note }
export async function updateNextFollowUp(leadId, data) {
  const res = await axios({
    url: `${API_URL.UPDATE_NEXT_FOLLOW_UP.url}/${leadId}/follow-up`,
    method: API_URL.UPDATE_NEXT_FOLLOW_UP.type,
    data,
  });
  return res.data;
}

// Move one follow-up to another day and time: { date, time, note }
export async function rescheduleFollowUp(id, data) {
  const res = await axios({
    url: `${API_URL.RESCHEDULE_FOLLOW_UP.url}/${id}`,
    method: API_URL.RESCHEDULE_FOLLOW_UP.type,
    data,
  });
  return res.data;
}

// Mark a call, meeting, task or follow_up as done. Only a meeting has a result: what came out of it
export async function updateLeadActivityStatus(kind, id, result) {
  const res = await axios({
    url: `${API_URL.UPDATE_LEAD_ACTIVITY_STATUS.url}/${kind}/${id}/status`,
    method: API_URL.UPDATE_LEAD_ACTIVITY_STATUS.type,
    data: { status: "completed", result },
  });
  return res.data;
}

// Delete a call, meeting, task, follow_up or attachment
export async function deleteLeadActivity(kind, id) {
  const res = await axios({
    url: `${API_URL.DELETE_LEAD_ACTIVITY.url}/${kind}/${id}`,
    method: API_URL.DELETE_LEAD_ACTIVITY.type,
  });
  return res.data;
}

// Get the tasks, meetings and calls of every lead, for the last tab of Follow-ups: { tasks, meetings, calls }
export async function fetchLeadActivities() {
  const res = await axios({ url: API_URL.GET_LEAD_ACTIVITIES.url, method: API_URL.GET_LEAD_ACTIVITIES.type });
  return res.data;
}
