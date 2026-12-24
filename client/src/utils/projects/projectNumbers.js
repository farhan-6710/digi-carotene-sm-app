import { format, parseISO } from "date-fns";
import { CalendarDays, CircleCheck, TriangleAlert } from "lucide-react";

import { getDaysLeft } from "@/utils/projects/monthProgress";
import { getProjectStatus } from "@/utils/projects/projectStatus";
import { daysUntil, isTaskOverdue } from "@/utils/tasks/rescheduleUtils";

const countStatus = (items, status) => items.filter((item) => item.status === status).length;
const isOpenTask = (task) => task.status !== "done" && task.status !== "cancelled";

// The headline numbers of all promised posts. rows: { project, progress }. Only active projects count
export function buildPromisedPostsCards(rows, today) {
  const active = rows.filter(({ project }) => project.is_active);
  const total = (field) => active.reduce((sum, { progress }) => sum + progress[field], 0);
  return [
    { id: "behind", icon: TriangleAlert, label: "Projects behind", value: active.filter(({ progress }) => progress.behindBy > 0).length },
    { id: "done", icon: CircleCheck, label: "Promised posts done", value: `${total("done")} of ${total("promised")}` },
    { id: "days", icon: CalendarDays, label: "Days left this month", value: getDaysLeft(today) },
  ];
}

// "in 19 days", "today" or "5 days late"
function getDueHint(days) {
  if (days === 0) return "today";
  const count = Math.abs(days);
  const text = `${count} ${count === 1 ? "day" : "days"}`;
  return days > 0 ? `in ${text}` : `${text} late`;
}

// The day a project is due. Only a project that still runs says how many days are left or that it is late
function getDueNumber(project, now) {
  if (!project.eta_date) return { label: "Due", value: "No date" };
  const value = format(parseISO(project.eta_date), "MMM d, yyyy");
  if (getProjectStatus(project) !== "active") return { label: "Due", value };

  const days = daysUntil(project.eta_date, now);
  return { label: "Due", value, hint: getDueHint(days), isBad: days < 0 };
}

// The numbers of a development or other project for RecordNumbers. Tasks that did not load are "—", never 0
export function buildTaskNumbers(project, tasks, now) {
  const late = tasks?.filter((task) => isTaskOverdue(task, now)).length ?? 0;
  return [
    getDueNumber(project, now),
    { label: "Open tasks", value: tasks?.filter(isOpenTask).length ?? "—" },
    late > 0 && { label: "Late tasks", value: late, isBad: true },
    { label: "Done tasks", value: tasks ? countStatus(tasks, "done") : "—" },
  ].filter(Boolean);
}

// The same for a client, without the late tasks: those are up to the team
export const buildClientTaskNumbers = (project, tasks, now) =>
  buildTaskNumbers(project, tasks, now).filter(({ label }) => label !== "Late tasks");

// How far the posts are, for a client or a guest: only the posts, not what is behind.
// hint: one text below every number, such as "This month", instead of what each number means
export function buildPostNumbers(posts, hint) {
  const posted = countStatus(posts, "posted");
  const scheduled = countStatus(posts, "scheduled");
  return [
    { label: "Posted", value: posted, hint: hint ?? "Online now" },
    { label: "Scheduled", value: scheduled, hint: hint ?? "Ready to go out" },
    { label: "In the making", value: posts.length - posted - scheduled, hint: hint ?? "Not scheduled yet" },
  ];
}
