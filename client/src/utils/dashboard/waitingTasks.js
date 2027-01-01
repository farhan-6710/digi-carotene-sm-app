import { buildSubtaskDetailPath, buildTaskDetailPath, buildWaitingTasksPath } from "@/constants/routes/tasksRoutes";
import { PRIORITY_ORDER } from "@/constants/dashboard/dashboard";
import { isTaskOverdue } from "@/utils/tasks/taskDue";
import { dayText } from "@/utils/shared/dayText";
import { overdueText } from "@/utils/dashboard/overdueText";
import { groupRows } from "@/utils/dashboard/groupRows";

export const isReviewer = (task, memberId) => task.status === "in_review" && task.reviewer_id === memberId;
export const isAssigned = (task, memberId) => task.assignees.some((assignee) => assignee.team_member_id === memberId);

export const getTaskPath = (task) =>
  task.parent_id ? buildSubtaskDetailPath(task.parent_id, task.id) : buildTaskDetailPath(task.id);

const namesOf = (task) => task.assignees.map((assignee) => assignee.team_member?.member_name).filter(Boolean).join(", ");

// The highest priority first, then the earliest due date
const byUrgency = (a, b) =>
  PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || (a.eta_date ?? "").localeCompare(b.eta_date ?? "");

// The tasks that wait for this member: to review, late, and late ones they only follow. The list of tasks shows the same
// ones. A task that waits for the review of somebody else is not late for the person who made it
export function getWaitingTasks(tasks, memberId, now) {
  const reviews = tasks.filter((task) => isReviewer(task, memberId)).toSorted(byUrgency);
  const others = tasks.filter((task) => !isReviewer(task, memberId) && isTaskOverdue(task, now)).toSorted(byUrgency);
  return {
    reviews,
    late: others.filter((task) => isAssigned(task, memberId) && task.status !== "in_review"),
    followed: others.filter((task) => !isAssigned(task, memberId)),
  };
}

const toRow = (task, details, now) => ({
  id: task.id,
  kind: "task",
  title: task.title,
  detail: [...details, task.projects?.project_name].filter(Boolean).join(" · "),
  since: task.eta_date ? overdueText(task.eta_date, task.eta_time, now) : "",
  isLate: true,
  to: getTaskPath(task),
  action: "Open task",
  name: task.title,
  day: task.eta_date,
});

const toReviewRow = (task, now) => ({
  ...toRow(task, [namesOf(task)], now),
  kind: "review",
  title: `Review: ${task.title}`,
  since: task.eta_date ? `Due ${dayText(task.eta_date, now)}` : "No due date",
  isLate: isTaskOverdue(task, now),
  action: "Review",
});

const REVIEW_GROUP = {
  id: "reviews", kind: "review", title: "tasks to review", to: buildWaitingTasksPath("reviews"),
  action: "Open reviews", sinceWords: "First due",
};
const LATE_GROUP = {
  id: "late-tasks", kind: "task", title: "overdue tasks", to: buildWaitingTasksPath("late"), action: "Open overdue tasks", isLate: true,
};
const FOLLOWED_GROUP = {
  id: "followed-tasks", kind: "task", title: "overdue tasks that you follow", to: buildWaitingTasksPath("followed"),
  action: "Open these tasks", isLate: true,
};

// The waiting tasks as rows for "Needs attention"
export function getWaitingTaskRows(tasks, memberId, now) {
  const { reviews, late, followed } = getWaitingTasks(tasks, memberId, now);
  return {
    reviews: groupRows(reviews.map((task) => toReviewRow(task, now)), REVIEW_GROUP, now),
    late: groupRows(late.map((task) => toRow(task, [task.priority === "high" && "High priority"], now)), LATE_GROUP, now),
    followed: groupRows(followed.map((task) => toRow(task, ["You follow this", namesOf(task)], now)), FOLLOWED_GROUP, now),
  };
}
