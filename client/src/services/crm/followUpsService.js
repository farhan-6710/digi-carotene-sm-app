import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the work of one day: { overdue, due_today, new_leads, meetings }. Without an owner that of everyone,
// and without a date that of today
export async function fetchFollowUps(ownerId, date) {
  const res = await axios({
    url: API_URL.GET_FOLLOW_UPS.url,
    method: API_URL.GET_FOLLOW_UPS.type,
    params: { owner_id: ownerId, date },
  });
  return res.data;
}
