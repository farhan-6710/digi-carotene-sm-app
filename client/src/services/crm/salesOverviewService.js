import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the leads, stage changes and activities that the overview counts: { leads, history, activities }.
// params: { from, to } are exact times. Without them there is no limit
export async function fetchSalesOverview(params) {
  const res = await axios({ url: API_URL.GET_SALES_OVERVIEW.url, method: API_URL.GET_SALES_OVERVIEW.type, params });
  return res.data;
}
