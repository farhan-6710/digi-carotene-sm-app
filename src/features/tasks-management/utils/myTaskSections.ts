import { MOVE_TARGETS, MY_TASK_SECTIONS, UPCOMING_DAYS } from "@/features/tasks-management/constants/myTasks";
import type { MyTaskSection, MyTaskSectionId } from "@/features/tasks-management/types/myTasks";
import type { Task } from "@/features/tasks-management/types/types";
import { fromTaskDueAt, toTaskDueColumns } from "@/features/tasks-management/utils/taskDueUtils";

const DAY_MS = 86_400_000;
const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 } as const;

const dueMs = (task: Task) =>
  task.eta_date && task.eta_time ? Date.parse(toTaskDueColumns(task.eta_date, task.eta_time).due_at) : null;

/** The calendar date in India. */
const istDate = (ms: number) => fromTaskDueAt(new Date(ms).toISOString()).eta_date;

function sectionFor(task: Task, memberId: string, now: number): MyTaskSectionId | null {
  if (task.status === "done" || task.status === "cancelled") return null;
  if (task.status === "in_review" && task.reviewer_id === memberId) return "review";
  if (!task.assignees.some((assignee) => assignee.team_member_id === memberId)) return null;
  if (["in_review", "waiting_on_client", "blocked"].includes(task.status)) return "waiting";

  const due = dueMs(task);
  if (due === null) return "none";
  if (due < now) return "overdue";
  if (istDate(due) === istDate(now)) return "today";
  return istDate(due) <= istDate(now + UPCOMING_DAYS * DAY_MS) ? "upcoming" : "later";
}

/** One person's open work, grouped and sorted by due time then priority. Empty sections are left out, except those a task can be moved to. */
export function buildMyTaskSections(tasks: Task[], memberId: string, now: Date): MyTaskSection[] {
  const sorted = [...tasks].sort(
    (a, b) => (dueMs(a) ?? Infinity) - (dueMs(b) ?? Infinity) || PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority],
  );

  return MY_TASK_SECTIONS.map(({ id, label }) => ({
    id,
    label,
    tasks: sorted.filter((task) => sectionFor(task, memberId, now.getTime()) === id),
  })).filter((section) => section.tasks.length > 0 || MOVE_TARGETS.some((target) => target.id === section.id));
}
