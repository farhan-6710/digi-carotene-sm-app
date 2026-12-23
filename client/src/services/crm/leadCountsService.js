import axios from "axios";

import { API_URL } from "@/constants/API";

// Count the leads added this month and by the same day of the month before, and the open leads that are overdue, with
// how many became overdue in the last 7 days: { new_this_month, new_last_month, overdue, newly_overdue }
export async function fetchLeadCounts() {
  const res = await axios({ url: API_URL.GET_LEAD_COUNTS.url, method: API_URL.GET_LEAD_COUNTS.type });
  return res.data;
}

// Count the signed-in member's own follow-ups that are past due
export async function fetchOverdueFollowUpsCount() {
  const res = await axios({
    url: API_URL.GET_OVERDUE_FOLLOW_UPS_COUNT.url,
    method: API_URL.GET_OVERDUE_FOLLOW_UPS_COUNT.type,
  });
  return res.data.count;
}
