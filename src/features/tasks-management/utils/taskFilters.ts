import { ME_FILTER_VALUE, NO_REVIEWER_VALUE } from "@/features/tasks-management/constants/taskFilters";
import type { TaskDueFilterId, TaskFilters } from "@/features/tasks-management/types/taskFilters";
import type { Task } from "@/features/tasks-management/types/types";
import type { DateRangeBounds } from "@/shared/types/formControls";
import { serializeUrlDate } from "@/shared/utils/urlDateParams";
import { fromTaskDueAt, toTaskDueColumns } from "@/features/tasks-management/utils/taskDueUtils";

const DAY_MS = 86_400_000;

export const EMPTY_TASK_FILTERS: TaskFilters = { assignees: [], reviewers: [], raisedBy: [], priorities: [], due: "" };

export const splitList = (value: string): string[] => value.split(",").map((item) => item.trim()).filter(Boolean);

export const istDate = (ms: number) => fromTaskDueAt(new Date(ms).toISOString()).eta_date;
export const addDays = (date: string, days: number) => new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);

/** Monday of the week that holds the India date. */
export function weekStart(date: string): string {
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  return addDays(date, -((weekday + 6) % 7));
}

function matchesDue(task: Task, due: TaskDueFilterId, now: Date): boolean {
  if (!task.eta_date || !task.eta_time) return due === "no_date";
  if (due === "no_date") return false;

  const closed = task.status === "done" || task.status === "cancelled";
  if (due === "overdue") {
    return !closed && Date.parse(toTaskDueColumns(task.eta_date, task.eta_time).due_at) < now.getTime();
  }

  const today = istDate(now.getTime());
  const thisWeek = weekStart(today);
  const ranges: Record<Exclude<TaskDueFilterId, "overdue" | "no_date">, [string, string]> = {
    today: [today, today],
    tomorrow: [addDays(today, 1), addDays(today, 1)],
    this_week: [thisWeek, addDays(thisWeek, 6)],
    next_week: [addDays(thisWeek, 7), addDays(thisWeek, 13)],
  };
  const [from, to] = ranges[due];
  return task.eta_date >= from && task.eta_date <= to;
}

/** Tasks due inside the page's period. Null range = all; a task with no due date shows in every period. */
export function filterTasksByPeriod(tasks: Task[], range: DateRangeBounds | null): Task[] {
  if (!range) return tasks;
  const from = serializeUrlDate(range.from);
  const to = serializeUrlDate(range.to);
  return tasks.filter((task) => !task.eta_date || (task.eta_date >= from && task.eta_date <= to));
}

const resolve = (ids: string[], meId: string | null) => ids.map((id) => (id === ME_FILTER_VALUE ? meId : id));

export function filterTasksByFilters(tasks: Task[], filters: TaskFilters, meId: string | null, now: Date): Task[] {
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
