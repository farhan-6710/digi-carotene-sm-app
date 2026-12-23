import axios from "axios";

import { API_URL } from "@/constants/API";
import { getMonthDays } from "@/utils/posts/monthDays";

// Get posts, earliest first: the user's own, or with `all`, `project_id` or `client_id` every one they may open.
// `from` and `to` (days such as "2026-12-31") and `status` narrow the list
export async function fetchPosts(params) {
  const res = await axios({ url: API_URL.GET_POSTS.url, method: API_URL.GET_POSTS.type, params });
  return res.data;
}

// Get every post, such as for the numbers of "This month" on Home
export const fetchAllPosts = () => fetchPosts({ all: true });

// Get the posted posts that were planned in a month
export const fetchPostedPostsForMonth = (year, month) =>
  fetchPosts({ all: true, status: "posted", ...getMonthDays(year, month) });

// Get the posts of a project
export const fetchPostsByProjectId = (projectId) => fetchPosts({ project_id: projectId });

// Get the posts of a client
export const fetchPostsByClientId = (clientId) => fetchPosts({ client_id: clientId });

// Get one post. Null when it does not exist or the user may not see it
export async function fetchPost(id) {
  try {
    const res = await axios({ url: `${API_URL.GET_POST.url}/${id}`, method: API_URL.GET_POST.type });
    return res.data;
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
}

// Add a post. The answer is the post, or { needs_approval: true } when it became an approval request
export async function createPost(data) {
  const res = await axios({ url: API_URL.CREATE_POST.url, method: API_URL.CREATE_POST.type, data });
  return res.data;
}

// Change a post
export async function updatePost(id, data) {
  const res = await axios({ url: `${API_URL.UPDATE_POST.url}/${id}`, method: API_URL.UPDATE_POST.type, data });
  return res.data;
}

// Change only the status. "posted" also saves the date and time now
export async function updatePostStatus(id, status) {
  const res = await axios({
    url: `${API_URL.UPDATE_POST_STATUS.url}/${id}/status`,
    method: API_URL.UPDATE_POST_STATUS.type,
    data: { status },
  });
  return res.data;
}

// Change the status of several posts. The answer says how many changed: { changed }
export async function updatePostStatuses(ids, status) {
  const res = await axios({
    url: API_URL.UPDATE_POST_STATUSES.url,
    method: API_URL.UPDATE_POST_STATUSES.type,
    data: { ids, status },
  });
  return res.data;
}

// Delete a post
export async function deletePost(id) {
  const res = await axios({ url: `${API_URL.DELETE_POST.url}/${id}`, method: API_URL.DELETE_POST.type });
  return res.data;
}

// Delete posts one by one. Stops at the first one that fails
export async function deletePostsByIds(ids) {
  for (const id of new Set(ids)) await deletePost(id);
}
