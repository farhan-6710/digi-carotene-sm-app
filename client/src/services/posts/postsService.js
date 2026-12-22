import axios from "axios";
import { format, lastDayOfMonth } from "date-fns";

import { API_URL } from "@/constants/API";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";

// Get posts, earliest first: the user's own, or with `all`, `project_id` or `client_id` every one they may open.
// `from` and `to` (days such as "2026-12-31") and `status` narrow the list
export async function fetchPosts(params) {
  const res = await axios({ url: API_URL.GET_POSTS.url, method: API_URL.GET_POSTS.type, params });
  return res.data;
}

// The first and last day of a month, for `from` and `to`
export function getMonthDays(year, month) {
  const firstDay = new Date(year, month - 1, 1);
  return { from: format(firstDay, "yyyy-MM-dd"), to: format(lastDayOfMonth(firstDay), "yyyy-MM-dd") };
}

// Get every post, such as for the numbers on the dashboard
export const fetchAllPosts = () => fetchPosts({ all: true });

// Get the posted posts that were planned in a month
export const fetchPostedPostsForMonth = (year, month) =>
  fetchPosts({ all: true, status: "posted", ...getMonthDays(year, month) });

export const fetchPostsForProjectId = (projectId) => fetchPosts({ project_id: projectId });

export const fetchPostsForClientId = (clientId) => fetchPosts({ client_id: clientId });

// Get the posts planned for today, by the clock of the user
export function fetchTodayPosts() {
  const today = serializeUrlDate(new Date());
  return fetchPosts({ all: true, from: today, to: today });
}

// Get the posts that are still in editing
export const fetchNotPostedPosts = () => fetchPosts({ all: true, status: "editing" });

// Get one post. Null when it does not exist or the user may not see it
export async function fetchPostById(id) {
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

// Delete a post
export async function deletePost(id) {
  const res = await axios({ url: `${API_URL.DELETE_POST.url}/${id}`, method: API_URL.DELETE_POST.type });
  return res.data;
}

// Delete posts one by one. Stops at the first one that fails
export async function deletePostsByIds(ids) {
  for (const id of new Set(ids)) await deletePost(id);
}
