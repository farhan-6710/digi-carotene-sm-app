import { differenceInCalendarDays } from "date-fns";

import { getChangePercent } from "@/utils/results/social-media/comparePeriods";

// With fewer other posts there is no usual post
const MIN_OTHER_POSTS = 3;
// Up to this many percent more or less is still the same
const SAME_PERCENT = 10;
// The numbers of a post grow for some days
const NEW_POST_DAYS = 3;

// The numbers of a post that are compared
const COMPARED = ["reach", "engagementRate", "views", "likes", "comments", "saves", "shares", "reposts"];

// The number in the middle, so one very successful post does not change what is usual
function getMiddle(values) {
  const sorted = values.toSorted((a, b) => a - b);
  const half = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[half] : (sorted[half - 1] + sorted[half]) / 2;
}

// What the other posts of the account usually get: { count, reach, likes… }. Null when there are too few of them.
// post and posts are rows from toPostRow
export function getUsualPost(post, posts) {
  const others = posts.filter(({ id }) => id !== post.id);
  if (others.length < MIN_OTHER_POSTS) return null;
  const middles = COMPARED.map((name) => [name, getMiddle(others.map((other) => other[name]))]);
  return { count: others.length, ...Object.fromEntries(middles) };
}

// A number next to the usual one, in words: { text: "45% more", direction: "up" }. direction is "same" for a small
// difference. Null when the usual post has 0, because no percentage says that
export function compareWithUsual(now, usual) {
  const percent = getChangePercent(now, usual);
  if (percent === null) return null;
  if (percent === 0) return { text: "the same", direction: "same" };
  const text = `${Math.abs(percent)}% ${percent > 0 ? "more" : "less"}`;
  if (Math.abs(percent) < SAME_PERCENT) return { text, direction: "same" };
  return { text, direction: percent > 0 ? "up" : "down" };
}

// Did the post do well, and what to do next: { title, tip }. usual: from getUsualPost
export function getPostVerdict(post, usual, now = new Date()) {
  if (differenceInCalendarDays(now, new Date(post.postedAt)) < NEW_POST_DAYS) {
    return { title: "Too new to judge", tip: "Look again in a few days. The numbers of a new post still grow." };
  }
  if (!usual) {
    return { title: "Nothing to compare it with yet", tip: "With a few more posts you see here how this one did." };
  }

  const reach = compareWithUsual(post.reach, usual.reach)?.direction ?? "same";
  const engagement = compareWithUsual(post.engagementRate, usual.engagementRate)?.direction ?? "same";

  if (reach === "up" && engagement === "down") {
    return { title: "Many saw it, but few reacted", tip: "Next time, give people a reason to react, such as a question." };
  }
  if (reach === "down" && engagement === "up") {
    return { title: "Few saw it, but they liked it", tip: "The idea works. Try it again with a stronger start or at another time." };
  }
  if (reach === "up" || engagement === "up") {
    return { title: "Better than a usual post", tip: "This works. Plan another post like it." };
  }
  if (reach === "down" || engagement === "down") {
    return { title: "Weaker than a usual post", tip: "Look at the best posts to see what works better." };
  }
  return { title: "Like a usual post", tip: "Look at the best posts to see what could bring more." };
}
