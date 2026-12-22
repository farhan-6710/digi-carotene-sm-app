import { projectKeyToTaskProjectIds } from "@/utils/projects/projectKindUtils";
import { toTaskDueColumns } from "@/utils/tasks/taskDueUtils";
import { isTaskOverdue } from "@/utils/tasks/rescheduleUtils";

/** A phrase, the people it names and the chosen project, ready to save. Nobody named means the signed-in person. */
export function toQuickAddTask(parsed, mentionIds, projectKey, meId) {
  const projectIds = projectKeyToTaskProjectIds(projectKey);
  if (!projectIds) return { ok: false, error: "Select a project." };
  const fallback = meId ? [meId] : [];
  const assignees = mentionIds.length > 0 ? mentionIds : fallback;
  if (assignees.length === 0) return { ok: false, error: "Name someone with @." };

  return {
    ok: true,
    value: {
      ...projectIds,
      title: parsed.title,
      assignee_ids: assignees,
      priority: parsed.priority ?? "medium",
      ...toTaskDueColumns(parsed.due.date, parsed.due.time),
      ...(parsed.type ? { type: parsed.type } : {}),
    },
  };
}

/** Past dates only warn; the task is still created. */
export const isQuickAddDuePast = (parsed, now) =>
  isTaskOverdue({ eta_date: parsed.due.date, eta_time: parsed.due.time, status: "todo" }, now);
