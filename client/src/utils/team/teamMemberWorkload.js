import { buildWaitingTasksPath, TASKS_PATH } from "@/constants/routes/tasksRoutes";
import { VIEW_AS_PARAM } from "@/constants/tasks/taskFilters";
import { getWaitingTasks } from "@/utils/dashboard/waitingTasks";

const countText = (count, one, many) => `${count} ${count === 1 ? one : many}`;

// The tasks page as this member sees it. show: "late" or "reviews" for only those
export function buildMemberTasksPath(memberId, show) {
  return show ? `${buildWaitingTasksPath(show)}&${VIEW_AS_PARAM}=${memberId}` : `${TASKS_PATH}?${VIEW_AS_PARAM}=${memberId}`;
}

// The open tasks of a member, the first due on top and those without a date last
export function getOpenTasks(tasks) {
  return tasks
    .filter((task) => task.status !== "done" && task.status !== "cancelled")
    .toSorted((a, b) => (a.eta_date ?? "9999").localeCompare(b.eta_date ?? "9999"));
}

// The numbers in the top card of a member: projects, plans, open and late tasks. Without any work there are none.
// tasks: undefined when they did not load, then their numbers are "—". href: the page the number opens
export function buildWorkloadNumbers({ memberId, projectCount, managedCount, planCount, tasks }, now = new Date()) {
  const open = tasks ? getOpenTasks(tasks).length : "—";
  const late = tasks ? getWaitingTasks(tasks, memberId, now).late.length : "—";
  if (projectCount === 0 && planCount === 0 && open === 0) return [];

  return [
    { label: "Projects", value: projectCount, hint: managedCount > 0 ? `Manages ${managedCount}` : null },
    planCount > 0 && { label: "Production plans", value: planCount },
    { label: "Open tasks", value: open, href: open > 0 ? buildMemberTasksPath(memberId) : null },
    open !== 0 && {
      label: "Late tasks",
      value: late,
      isBad: late > 0,
      href: late > 0 ? buildMemberTasksPath(memberId, "late") : null,
    },
  ].filter(Boolean);
}

// What to do next for a member, the most urgent first: { text, action, to }. Without `to` the action opens a sheet: the
// form to give a role, or the one to assign projects. Null when nothing needs attention, or when the tasks did not load
export function getMemberNextStep({ member, projectCount, planCount, tasks }, now = new Date()) {
  if (!member.role) return { text: "They have no role, so they can open almost nothing.", action: "Give a role" };
  if (!tasks) return null;
  const open = getOpenTasks(tasks).length;
  const { late, reviews } = getWaitingTasks(tasks, member.id, now);

  if (member.on_leave) {
    if (open === 0) return null;
    return {
      text: `On leave with ${countText(open, "open task", "open tasks")}. Who takes over?`,
      action: "See tasks",
      to: buildMemberTasksPath(member.id),
    };
  }
  if (late.length > 0) {
    return {
      text: `${countText(late.length, "task is", "tasks are")} late.`,
      action: "See late tasks",
      to: buildMemberTasksPath(member.id, "late"),
    };
  }
  if (reviews.length > 0) {
    return {
      text: `${countText(reviews.length, "task waits", "tasks wait")} for their review.`,
      action: "See reviews",
      to: buildMemberTasksPath(member.id, "reviews"),
    };
  }
  if (projectCount === 0 && planCount === 0 && open === 0) {
    return { text: "They have no projects, plans or tasks now.", action: "Assign projects" };
  }
  return null;
}
