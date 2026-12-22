import axios from "axios";

import { API_URL } from "@/constants/API";

// Get the posts that wait for the signed-in member's approval, oldest first
export async function fetchPostApprovals() {
  const res = await axios({ url: API_URL.GET_POST_APPROVALS.url, method: API_URL.GET_POST_APPROVALS.type });
  return res.data;
}

// Count them for the bell
export async function fetchPostApprovalsCount() {
  const res = await axios({
    url: API_URL.GET_POST_APPROVALS_COUNT.url,
    method: API_URL.GET_POST_APPROVALS_COUNT.type,
  });
  return res.data.count;
}

// Approve or reject a request. data: { status: "approved" } or { status: "rejected", rejection_reason }
export async function reviewPostApproval(id, data) {
  const res = await axios({
    url: `${API_URL.REVIEW_POST_APPROVAL.url}/${id}`,
    method: API_URL.REVIEW_POST_APPROVAL.type,
    data,
  });
  return res.data;
}
