import { TASK_WORK_PRIORITY_RANK } from "@/constants/dashboard/taskDigestEmail";

/** Highest priority first, then earliest ETA date and time. */
export function compareWorkItemsByPriority(a, b) {
  const byPriority =
    TASK_WORK_PRIORITY_RANK[b.priority] - TASK_WORK_PRIORITY_RANK[a.priority];
  if (byPriority !== 0) {
    return byPriority;
  }

  const byDate = a.eta_date.localeCompare(b.eta_date);
  if (byDate !== 0) {
    return byDate;
  }

  return a.eta_time.localeCompare(b.eta_time);
}
