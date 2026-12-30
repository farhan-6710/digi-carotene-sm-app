import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the leads, stage changes and activities that the sales report counts: { leads, history, activities }.
// params: { from, to } are exact times. Without them there is no limit
export async function fetchSalesReport(params) {
  const res = await axios({ url: API_URL.GET_SALES_REPORT.url, method: API_URL.GET_SALES_REPORT.type, params });
  return res.data;
}
