import axios from "axios";

import { API_URL } from "@/constants/API";

// Count the leads added in a period and in the days before it, and the open leads that are overdue now, with how many
// became overdue in the period: { new_leads, new_leads_before, overdue, newly_overdue }.
// range, daysBefore: { from, to }, or null for no limit
export async function fetchLeadCounts(range, daysBefore) {
  const params = { from: range?.from, to: range?.to, before_from: daysBefore?.from, before_to: daysBefore?.to };
  const res = await axios({ url: API_URL.GET_LEAD_COUNTS.url, method: API_URL.GET_LEAD_COUNTS.type, params });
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
