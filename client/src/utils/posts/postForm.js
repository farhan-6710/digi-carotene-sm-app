import { format } from "date-fns";

import { DEFAULT_POST_TIME } from "@/constants/posts/postSchedule";
import { DEFAULT_POST_STATUS, DEFAULT_POST_TYPE } from "@/constants/posts/postsManagement";
import { parseDateTime } from "@/utils/posts/postDelayUtils";
import { toPostDateTimeValue, toDateAndTime } from "@/utils/posts/postScheduleUtils";
import { normalizePostTime } from "@/utils/posts/postTimeUtils";

// The form of a new post at this day and time, with the project already chosen when it is opened from one
export function newPostForm(date, project, time = DEFAULT_POST_TIME) {
  return {
    projectId: project?.projectId ?? "",
    projectName: project?.projectName ?? "",
    postTitle: "",
    postType: DEFAULT_POST_TYPE,
    socials: [],
    postLinks: {},
    toBePostedOn: toDayAndTime(date, time),
    postedOn: null,
    status: DEFAULT_POST_STATUS,
  };
}

// The form of a saved post
export function toPostForm(post) {
  const [year, month, day] = post.to_be_posted_date.split("-").map(Number);
  const projectName = post.project_name ?? "Unknown project";

  return {
    projectId: post.project_id,
    projectName: post.client_name ? `${projectName} (${post.client_name})` : projectName,
    postTitle: post.post_title ?? "",
    postType: post.post_type,
    socials: post.socials ?? [],
    postLinks: post.post_links ?? {},
    toBePostedOn: { year, month, day, time: normalizePostTime(post.to_be_posted_time) },
    postedOn: toPostDateTimeValue(post.posted_date, post.posted_time),
    status: post.status,
  };
}

// What a new status changes. "Posted" starts with the time now, every other status has no posted time
export function toStatusValues(form, status, now = new Date()) {
  if (status !== "posted") return { status, postedOn: null };
  return { status, postedOn: form.postedOn ?? toDayAndTime(now, format(now, "h:mm a")) };
}

// True when the planned time of the form is over
export function isPlannedInPast({ toBePostedOn }, now = new Date()) {
  const planned = toDateAndTime(toBePostedOn);
  return planned !== null && parseDateTime(planned.date, planned.time) < now;
}

const toDayAndTime = (date, time) => ({
  year: date.getFullYear(),
  month: date.getMonth() + 1,
  day: date.getDate(),
  time,
});

// The same post one day later. It keeps the time and clears the posted date
export function moveToNextDay(form) {
  const { year, month, day, time } = form.toBePostedOn;
  return { ...form, toBePostedOn: toDayAndTime(new Date(year, month - 1, day + 1), time), postedOn: null };
}

// Save is possible once a project, a day and a time are set
export function hasRequiredPostFields({ projectId, toBePostedOn }) {
  return Boolean(projectId && toBePostedOn?.time.trim());
}

// Why the dates can't be sent, or null. The server checks everything else
export function findPostDateProblem({ toBePostedOn, status, postedOn }) {
  if (!toDateAndTime(toBePostedOn)) return "Pick a day and a time for the post.";
  if (status === "posted" && postedOn && !toDateAndTime(postedOn)) {
    return "Pick a day and a time for \"Posted on\", or clear it.";
  }
  return null;
}

// What the server saves. It checks every value
export function toPostData(form) {
  return {
    projectId: form.projectId,
    postTitle: form.postTitle.trim() || null,
    postType: form.postType,
    socials: form.socials.length > 0 ? form.socials : null,
    postLinks: form.postLinks,
    toBePostedOn: toDateAndTime(form.toBePostedOn),
    posted: form.status === "posted" ? toDateAndTime(form.postedOn) : null,
    status: form.status,
  };
}

// One post on the page "Add posts" that is not saved yet. The id only tells the posts there apart
export const newDraft = (form) => ({ id: crypto.randomUUID(), form });
