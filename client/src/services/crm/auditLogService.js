import axios from "axios";

import { API_URL } from "@/constants/API";

// Get one page of the audit log, newest first: { rows, total, page, page_count }.
// params: { actor, entity, action, from, to, page }
export async function fetchAuditLog(params) {
  const res = await axios({ url: API_URL.GET_AUDIT_LOG.url, method: API_URL.GET_AUDIT_LOG.type, params });
  return res.data;
}
