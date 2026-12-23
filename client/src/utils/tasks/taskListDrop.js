import { TASK_DUE_BUCKET_LABELS, TASK_DUE_BUCKETS } from "@/constants/tasks/taskGrouping";
import { TASK_PRIORITIES } from "@/constants/tasks/taskPriorities";
import { TASK_STATUSES } from "@/constants/tasks/taskStatuses";
import { addDays, istDate, weekStart } from "@/utils/tasks/taskFilters";

const DAY_MS = 86_400_000;
const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

// Days from today to the first day of a due group. Overdue, this week, earlier and no date take no drops
function dueDays(bucket, now) {
  const today = istDate(now.getTime());
  const monday = weekStart(today);
  if (bucket === "today") return 0;
  if (bucket === "tomorrow") return 1;
  if (bucket === "next_week") return daysBetween(today, addDays(monday, 7));
  if (bucket === "later") return daysBetween(today, addDays(monday, 14));
  return null;
}

// What dropping a list row on a group changes, or null when that group takes no drops
export function listDropTarget(groupBy, groupId, now) {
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

// The days in the menu of a task: today, tomorrow and next week, which starts on Monday
export const getQuickDays = (now) => ["today", "tomorrow", "next_week"].map((bucket) => listDropTarget("due", bucket, now).due);
