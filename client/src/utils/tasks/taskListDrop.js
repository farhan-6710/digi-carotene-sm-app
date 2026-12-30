import { TASK_DUE_GROUP_LABELS } from "@/constants/tasks/taskLayout";
import { TASK_PRIORITIES } from "@/constants/tasks/taskPriorities";
import { TASK_STATUSES } from "@/constants/tasks/taskStatuses";
import { addDays } from "@/utils/shared/isoDay";
import { daysUntil, getToday, weekStart } from "@/utils/tasks/taskDue";

// Days from today to the first day of a due group. Overdue, this week, earlier and no date take no drops
function daysToGroup(group, now) {
  const monday = weekStart(getToday(now));
  if (group === "today") return 0;
  if (group === "tomorrow") return 1;
  if (group === "next_week") return daysUntil(addDays(monday, 7), now);
  if (group === "later") return daysUntil(addDays(monday, 14), now);
  return null;
}

// What dropping a list row on a group changes, or null when that group takes no drops
export function listDropTarget(groupBy, groupId, now) {
  if (groupBy === "status") {
    return TASK_STATUSES.includes(groupId) ? { kind: "status", status: groupId } : null;
  }
  if (groupBy === "priority") {
    return TASK_PRIORITIES.includes(groupId) ? { kind: "priority", priority: groupId } : null;
  }
  if (groupBy !== "due") return null;
  const days = daysToGroup(groupId, now);
  return days === null ? null : { kind: "due", due: { label: TASK_DUE_GROUP_LABELS[groupId].toLowerCase(), days } };
}

// The days in the menu of a task: today, tomorrow and next week, which starts on Monday
export const getQuickDays = (now) => ["today", "tomorrow", "next_week"].map((group) => listDropTarget("due", group, now).due);
