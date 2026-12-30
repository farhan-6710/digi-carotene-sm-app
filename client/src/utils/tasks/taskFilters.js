import { ME_FILTER_VALUE, NO_REVIEWER_VALUE } from "@/constants/tasks/taskFilters";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";
import { addDays, getToday, isTaskOverdue, weekStart } from "@/utils/tasks/rescheduleUtils";

export const splitList = (value) => value.split(",").map((item) => item.trim()).filter(Boolean);

function matchesDue(task, due, now) {
  if (!task.eta_date || !task.eta_time) return due === "no_date";
  if (due === "no_date") return false;
  if (due === "overdue") return isTaskOverdue(task, now);

  const today = getToday(now);
  const thisWeek = weekStart(today);
  const ranges = {
    today: [today, today],
    tomorrow: [addDays(today, 1), addDays(today, 1)],
    this_week: [thisWeek, addDays(thisWeek, 6)],
    next_week: [addDays(thisWeek, 7), addDays(thisWeek, 13)],
  };
  const [from, to] = ranges[due];
  return task.eta_date >= from && task.eta_date <= to;
}

// Tasks due inside the page's period. Null range = all; a task with no due date shows in every period
export function filterTasksByPeriod(tasks, range) {
  if (!range) return tasks;
  const from = serializeUrlDate(range.from);
  const to = serializeUrlDate(range.to);
  return tasks.filter((task) => !task.eta_date || (task.eta_date >= from && task.eta_date <= to));
}

// The chosen people, with the own id in the place of "me"
const toMemberIds = (ids, meId) => ids.map((id) => (id === ME_FILTER_VALUE ? meId : id));

// The people, priority and due filters. Several choices in one filter mean "or"
export function filterTasksByFilters(tasks, filters, meId, now) {
  const assignees = toMemberIds(filters.assignees, meId);
  const reviewers = toMemberIds(filters.reviewers, meId);
  const raisedBy = toMemberIds(filters.raisedBy, meId);

  return tasks.filter(
    (task) =>
      (assignees.length === 0 || task.assignees.some((a) => a.team_member_id && assignees.includes(a.team_member_id))) &&
      (reviewers.length === 0 ||
        reviewers.some((id) => (id === NO_REVIEWER_VALUE ? task.reviewer_id === null : id === task.reviewer_id))) &&
      (raisedBy.length === 0 || raisedBy.includes(task.created_by_team_member_id)) &&
      (filters.priorities.length === 0 || filters.priorities.includes(task.priority)) &&
      (!filters.due || matchesDue(task, filters.due, now)),
  );
}
