import { buildLeadDetailPath } from "@/constants/routes/crmRoutes";
import { buildPostDetailPath } from "@/constants/routes/postsRoutes";
import { buildProductionPlanDetailPath } from "@/constants/routes/productionPlansRoutes";
import { SHOOTS_PATH } from "@/constants/routes/shootsRoutes";
import { TASK_STATUS_LABELS } from "@/constants/tasks/taskStatuses";
import { parseDateTime } from "@/utils/posts/postDelayUtils";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";
import { isPostLate } from "@/utils/dashboard/isPostLate";
import { getTaskPath, isAssigned, isReviewer } from "@/utils/dashboard/waitingTasks";
import { isTaskOverdue } from "@/utils/tasks/rescheduleUtils";

// "14:30" as "2:30 PM"
export function toTimeText(clock) {
  const [hour, minute] = clock.split(":");
  return `${Number(hour) % 12 || 12}:${minute} ${Number(hour) < 12 ? "AM" : "PM"}`;
}

const join = (...texts) => texts.filter(Boolean).join(" · ");

const toPostRow = (post, now) => ({
  id: post.id,
  kind: "post",
  time: post.to_be_posted_time,
  title: post.post_title?.trim() || "Post without a title",
  detail: join("Post", post.project_name),
  isLate: isPostLate(post, now),
  to: buildPostDetailPath(post.id),
  post,
});

const toShootRow = (shoot, person) => ({
  id: shoot.id,
  kind: "shoot",
  time: toTimeText(shoot.start_time),
  title: `Shoot for ${shoot.client_name || "a client"}`,
  detail: join(`Until ${toTimeText(shoot.end_time)}`, shoot.plan_name, shoot.notes),
  status: shoot.status === "completed" ? "Completed" : null,
  to: shoot.plan_name && person.canOpenPlans ? buildProductionPlanDetailPath(shoot.production_plan_id) : SHOOTS_PATH,
});

const toMeetingRow = (meeting) => ({
  id: meeting.id,
  kind: "meeting",
  time: meeting.from_time,
  title: meeting.title,
  detail: join("Meeting", meeting.lead?.name),
  to: buildLeadDetailPath(meeting.lead_id),
});

const toTaskRow = (task) => ({
  id: task.id,
  kind: "task",
  time: task.eta_time,
  title: task.title,
  detail: join("Task due", task.projects?.project_name),
  status: TASK_STATUS_LABELS[task.status],
  to: getTaskPath(task),
});

// The rows of "Today" by time, those without a time last. What stands in "Needs attention" is not here again
export function buildTodaysRows({ posts = [], shoots = [], meetings = [], tasks = [] }, person, now = new Date()) {
  const today = serializeUrlDate(now);
  const isInNeedsYou = (post) =>
    (person.canUpdatePost(post) && isPostLate(post, now)) || (!person.canApprovePosts && post.status === "changes_suggested");
  const isMyTaskToday = (task) =>
    task.eta_date === today &&
    isAssigned(task, person.memberId) &&
    !isReviewer(task, person.memberId) &&
    (!isTaskOverdue(task, now) || task.status === "in_review");
  const startOf = (row) => parseDateTime(today, row.time ?? "")?.getTime() ?? Number.MAX_SAFE_INTEGER;

  return [
    ...shoots.map((shoot) => toShootRow(shoot, person)),
    ...meetings.map(toMeetingRow),
    ...posts
      .filter((post) => post.to_be_posted_date === today && !isInNeedsYou(post))
      .map((post) => toPostRow(post, now)),
    ...tasks.filter(isMyTaskToday).map(toTaskRow),
  ].toSorted((a, b) => startOf(a) - startOf(b));
}
