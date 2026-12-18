import { TASK_DUE_BUCKET_LABELS, TASK_DUE_BUCKETS } from "@/features/tasks-management/constants/taskGrouping";
import { TASK_PRIORITIES } from "@/features/tasks-management/constants/taskPriorities";
import { TASK_STATUSES } from "@/features/tasks-management/constants/taskStatuses";
import type { ListDropTarget, TaskDueBucket, TaskGroupId } from "@/features/tasks-management/types/taskList";
import { addDays, istDate, weekStart } from "@/features/tasks-management/utils/taskFilters";

const DAY_MS = 86_400_000;
const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

/** Days from today to the first day of a due group. Overdue, this week, earlier and no date take no drops. */
function dueDays(bucket: TaskDueBucket, now: Date): number | null {
  const today = istDate(now.getTime());
  const monday = weekStart(today);
  if (bucket === "today") return 0;
  if (bucket === "tomorrow") return 1;
  if (bucket === "next_week") return daysBetween(today, addDays(monday, 7));
  if (bucket === "later") return daysBetween(today, addDays(monday, 14));
  return null;
}

/** What dropping a list row on a group changes, or null when that group takes no drops. */
export function listDropTarget(groupBy: TaskGroupId, groupId: string, now: Date): ListDropTarget | null {
  if (groupBy === "status") {
    const status = TASK_STATUSES.find((item) => item === groupId);
    return status ? { kind: "status", status } : null;
  }
  if (groupBy === "priority") {
    const priority = TASK_PRIORITIES.find((item) => item === groupId);
    return priority ? { kind: "priority", priority } : null;
  }
  if (groupBy !== "due") return null;
  const bucket = TASK_DUE_BUCKETS.find((item) => item === groupId);
  const days = bucket ? dueDays(bucket, now) : null;
  return bucket && days !== null ? { kind: "due", due: { label: TASK_DUE_BUCKET_LABELS[bucket].toLowerCase(), days } } : null;
}
