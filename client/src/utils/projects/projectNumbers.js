import { CalendarClock, CalendarDays, CalendarPlus, CircleCheck, FileText, Hourglass, ListTodo, Pencil, TriangleAlert } from "lucide-react";

import { getDaysLeft, getMonthProgress, getProgressLabel } from "@/utils/projects/monthProgress";
import { isTaskOverdue } from "@/utils/tasks/rescheduleUtils";

const countStatus = (items, status) => items.filter((item) => item.status === status).length;

// "2 reels, 1 story"
const toPlural = (word) => (word.endsWith("y") ? `${word.slice(0, -1)}ies` : `${word}s`);
const formatMissing = (types) =>
  types.map(({ one, missing }) => `${missing}\u00a0${missing === 1 ? one : toPlural(one)}`).join(", ");

// The headline numbers of a social media project: how this month goes
export function buildMonthCards(project, posts, today) {
  const progress = getMonthProgress(project, posts, today);
  const { monthPosts, promised, done } = progress;
  const daysLeft = getDaysLeft(today);
  const posted = countStatus(monthPosts, "posted");
  const scheduled = countStatus(monthPosts, "scheduled");
  const missingTypes = progress.types
    .map((item) => ({ ...item, missing: Math.max(0, item.promised - item.planned) }))
    .filter((item) => item.missing > 0);
  const missing = missingTypes.reduce((total, item) => total + item.missing, 0);

  // \u00a0 keeps "8 days left" on one line. A closed project is not late with anything
  const progressText = project.is_active
    ? `${getProgressLabel(progress)}, ${daysLeft}\u00a0${daysLeft === 1 ? "day" : "days"}\u00a0left`
    : "This project is inactive";

  return [
    {
      id: "done",
      icon: CircleCheck,
      label: promised > 0 ? "Promised posts done this month" : "Posted this month",
      value: promised > 0 ? `${done} of ${promised}` : posted,
      description: progressText,
    },
    { id: "scheduled", icon: CalendarClock, label: "Scheduled", value: scheduled, description: "Ready to go out this month" },
    {
      id: "in-progress",
      icon: Hourglass,
      label: "In progress",
      value: monthPosts.length - posted - scheduled,
      description: "Not scheduled yet",
    },
    {
      id: "missing",
      icon: CalendarPlus,
      label: "Still to plan",
      value: missing,
      description: missing > 0 ? formatMissing(missingTypes) : "Every promised post has a date",
    },
  ];
}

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

// The headline numbers of a development or other project. Without tasks, while they load or fail, a number is "—"
export function buildTaskCards(tasks, now) {
  const open = tasks?.filter((task) => task.status !== "done" && task.status !== "cancelled");
  return [
    { id: "open", icon: ListTodo, label: "Open tasks", value: open?.length ?? "—" },
    { id: "late", icon: CalendarClock, label: "Late tasks", value: open?.filter((task) => isTaskOverdue(task, now)).length ?? "—" },
    { id: "done", icon: CircleCheck, label: "Done tasks", value: tasks ? countStatus(tasks, "done") : "—" },
  ];
}

// The headline numbers for a client or a guest: only the posts, not what is behind
export function buildPostCards(posts) {
  return [
    { id: "total", icon: FileText, label: "Total posts", value: posts.length },
    { id: "posted", icon: CircleCheck, label: "Posted", value: countStatus(posts, "posted") },
    { id: "scheduled", icon: CalendarClock, label: "Scheduled", value: countStatus(posts, "scheduled") },
    { id: "editing", icon: Pencil, label: "Editing", value: countStatus(posts, "editing") },
  ];
}
