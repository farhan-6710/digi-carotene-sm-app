import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// Addresses for posts and their approvals
export const POSTS_API = {
  // Social media posts
  GET_POSTS: { url: `${BASE}/posts`, type: REQUEST_TYPE.GET },
  GET_POST: { url: `${BASE}/posts`, type: REQUEST_TYPE.GET },
  CREATE_POST: { url: `${BASE}/posts`, type: REQUEST_TYPE.POST },
  UPDATE_POST: { url: `${BASE}/posts`, type: REQUEST_TYPE.PUT },
  UPDATE_POST_STATUS: { url: `${BASE}/posts`, type: REQUEST_TYPE.PUT },
  UPDATE_POST_STATUSES: { url: `${BASE}/posts/status`, type: REQUEST_TYPE.PUT },
  DELETE_POST: { url: `${BASE}/posts`, type: REQUEST_TYPE.DELETE },

  // Posts that wait for approval
  GET_POST_APPROVALS: { url: `${BASE}/post-approvals`, type: REQUEST_TYPE.GET },
  GET_POST_APPROVALS_COUNT: { url: `${BASE}/post-approvals/count`, type: REQUEST_TYPE.GET },
  REVIEW_POST_APPROVAL: { url: `${BASE}/post-approvals`, type: REQUEST_TYPE.PUT },
};
