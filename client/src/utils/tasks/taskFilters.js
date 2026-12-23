import { ME_FILTER_VALUE, NO_REVIEWER_VALUE } from "@/constants/tasks/taskFilters";
import { serializeUrlDate } from "@/utils/shared/urlDateParams";
import { fromTaskDueAt, toTaskDueColumns } from "@/utils/tasks/taskDueUtils";

const DAY_MS = 86_400_000;

export const EMPTY_TASK_FILTERS = { assignees: [], reviewers: [], raisedBy: [], priorities: [], due: "" };

export const splitList = (value) => value.split(",").map((item) => item.trim()).filter(Boolean);

export const istDate = (ms) => fromTaskDueAt(new Date(ms).toISOString()).eta_date;
export const addDays = (date, days) => new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);

// Monday of the week that holds the India date
export function weekStart(date) {
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  return addDays(date, -((weekday + 6) % 7));
}

function matchesDue(task, due, now) {
  if (!task.eta_date || !task.eta_time) return due === "no_date";
  if (due === "no_date") return false;

  const closed = task.status === "done" || task.status === "cancelled";
  if (due === "overdue") {
    return !closed && Date.parse(toTaskDueColumns(task.eta_date, task.eta_time).due_at) < now.getTime();
  }

  const today = istDate(now.getTime());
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

const resolve = (ids, meId) => ids.map((id) => (id === ME_FILTER_VALUE ? meId : id));

// The people, priority and due filters. Several choices in one filter mean "or"
export function filterTasksByFilters(tasks, filters, meId, now) {
  const assignees = resolve(filters.assignees, meId);
  const reviewers = resolve(filters.reviewers, meId);
  const raisedBy = resolve(filters.raisedBy, meId);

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
