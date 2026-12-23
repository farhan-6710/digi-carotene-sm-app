import { buildSubtaskDetailPath, buildTaskDetailPath } from "@/constants/routes/tasksRoutes";
import { PRIORITY_ORDER } from "@/constants/today/today";
import { isTaskOverdue } from "@/utils/tasks/rescheduleUtils";
import { dayText, lateText } from "@/utils/today/dayText";

export const isReviewer = (task, memberId) => task.status === "in_review" && task.reviewer_id === memberId;
export const isAssigned = (task, memberId) => task.assignees.some((assignee) => assignee.team_member_id === memberId);

export const getTaskPath = (task) =>
  task.parent_id ? buildSubtaskDetailPath(task.parent_id, task.id) : buildTaskDetailPath(task.id);

const namesOf = (task) => task.assignees.map((assignee) => assignee.team_member?.member_name).filter(Boolean).join(", ");

// The highest priority first, then the earliest due date
const byUrgency = (a, b) =>
  PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || a.eta_date.localeCompare(b.eta_date);

const toRow = (task, details, now) => ({
  id: task.id,
  kind: "task",
  title: task.title,
  detail: [...details, task.projects?.project_name].filter(Boolean).join(" · "),
  since: lateText(task.eta_date, task.eta_time, now),
  isLate: true,
  to: getTaskPath(task),
  action: "Open task",
});

// The tasks that wait for this member, as rows: to review, late, and late ones they only follow.
// A task that waits for the review of somebody else is not late for the person who made it
export function getWaitingTasks(tasks, memberId, now) {
  const reviews = tasks.filter((task) => isReviewer(task, memberId));
  const others = tasks.filter((task) => !isReviewer(task, memberId) && isTaskOverdue(task, now)).toSorted(byUrgency);
  const mine = others.filter((task) => isAssigned(task, memberId) && task.status !== "in_review");
  const followed = others.filter((task) => !isAssigned(task, memberId));

  return {
    reviews: reviews.toSorted(byUrgency).map((task) => ({
      ...toRow(task, [namesOf(task)], now),
      kind: "review",
      title: `Review: ${task.title}`,
      since: `Due ${dayText(task.eta_date, now)}`,
      isLate: isTaskOverdue(task, now),
      action: "Review",
    })),
    late: mine.map((task) => toRow(task, [task.priority === "high" && "High priority"], now)),
    followed: followed.map((task) => toRow(task, ["You follow this", namesOf(task)], now)),
  };
}
