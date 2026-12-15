import { projectKeyToTaskProjectIds } from "@/features/sm-projects/utils/projectKindUtils";
import type { ParsedQuickAdd } from "@/features/tasks-management/types/quickAdd";
import type { CreateTaskInput } from "@/features/tasks-management/types/taskInputs";
import { isTaskOverdue } from "@/features/tasks-management/utils/rescheduleUtils";
import type { Result } from "@/shared/types/result";

/** A phrase, the people it names and the chosen project, ready to save. Nobody named means the signed-in person. */
export function buildQuickAddInput(
  parsed: ParsedQuickAdd,
  mentionIds: string[],
  projectKey: string,
  meId: string | null,
): Result<CreateTaskInput> {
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
      assigneeTeamMemberIds: assignees,
      priority: parsed.priority ?? "medium",
      etaDate: parsed.due.date,
      etaTime: parsed.due.time,
      ...(parsed.type ? { type: parsed.type } : {}),
    },
  };
}

/** Past dates only warn; the task is still created. */
export const isQuickAddDuePast = (parsed: ParsedQuickAdd, now: Date): boolean =>
  isTaskOverdue({ eta_date: parsed.due.date, eta_time: parsed.due.time, status: "todo" }, now);
