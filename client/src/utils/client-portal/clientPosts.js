import { isSameMonth } from "date-fns";

import { comparePostTimes } from "@/utils/posts/postTimeUtils";
import { parseUrlDateParam, serializeUrlDate } from "@/utils/shared/urlDateParams";

// The day a post went out, or the day it is planned for
export const getPostDay = (post) => (post.status === "posted" && post.posted_date) || post.to_be_posted_date;

// The time that belongs to that day
export const getPostTime = (post) =>
  post.status === "posted" && post.posted_date ? post.posted_time : post.to_be_posted_time;

const byDay = (a, b) =>
  getPostDay(a).localeCompare(getPostDay(b)) || comparePostTimes(getPostTime(a) ?? "", getPostTime(b) ?? "");

// The posts for each choice above the list. coming: from today by the clock of the user, the next one first.
// The others start with the newest
export function groupClientPosts(posts, now = new Date()) {
  const today = serializeUrlDate(now);
  const newestFirst = posts.toSorted((a, b) => byDay(b, a));
  return {
    coming: posts.filter((post) => post.status !== "posted" && post.to_be_posted_date >= today).toSorted(byDay),
    posted: newestFirst.filter((post) => post.status === "posted"),
    all: newestFirst,
  };
}

export const countPostedThisMonth = (posts, now = new Date()) =>
  posts.filter((post) => post.status === "posted" && isSameMonth(parseUrlDateParam(getPostDay(post)), now)).length;
