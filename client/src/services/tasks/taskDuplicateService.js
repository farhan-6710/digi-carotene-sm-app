import { toDuplicateSubtaskInput, toDuplicateTaskInput } from "@/features/tasks-management/utils/taskDuplicateUtils";
import { createSubtask, fetchSubtasksForTask } from "@/services/tasks/subtasksService";
import { createTask } from "@/services/tasks/taskMutationsService";

/** Copies the task and its subtasks (all back to To do). Comments, history and time are not copied. */
export async function duplicateTaskWithSubtasks(task, teamMemberId) {
  const copy = await createTask(toDuplicateTaskInput(task), teamMemberId);
  const subtasks = await fetchSubtasksForTask(task.id);
  for (const subtask of subtasks) {
    await createSubtask(toDuplicateSubtaskInput(subtask, copy.id, teamMemberId), { teamMemberId });
  }
  return copy;
}
