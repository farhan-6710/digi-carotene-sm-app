import axios from "axios";

import { API_URL } from "@/constants/API";

// Get every meeting with a lead, for the Meetings page
export async function fetchLeadMeetings() {
  const res = await axios({ url: API_URL.GET_LEAD_MEETINGS.url, method: API_URL.GET_LEAD_MEETINGS.type });
  return res.data;
}

// Add a meeting: { title, from_date, from_time, to_date, to_time, venue, meeting_link, owner_id, attendee_ids }.
// The server emails the attendees and answers { invites_sent, invites_failed, invite_error }
export async function createLeadMeeting(leadId, data) {
  const res = await axios({
    url: `${API_URL.CREATE_LEAD_MEETING.url}/${leadId}/meetings`,
    method: API_URL.CREATE_LEAD_MEETING.type,
    data,
  });
  return res.data;
}

// Change a meeting that is still open. Takes and answers the same as createLeadMeeting
export async function updateLeadMeeting(id, data) {
  const res = await axios({
    url: `${API_URL.UPDATE_LEAD_MEETING.url}/${id}`,
    method: API_URL.UPDATE_LEAD_MEETING.type,
    data,
  });
  return res.data;
}
