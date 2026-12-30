import { SubtaskFormSheet } from "@/components/tasks/form/SubtaskFormSheet";
import { TaskFormSheet } from "@/components/tasks/form/TaskFormSheet";

// The form that was opened from an open task. form: { task } edits the task, { subtask, parentTask } edits a subtask,
// or adds one when subtask is null
export function OpenTaskForm({ form, onClose }) {
  if (form.task) return <TaskFormSheet task={form.task} onClose={onClose} />;
  return <SubtaskFormSheet subtask={form.subtask} parentTask={form.parentTask} onClose={onClose} />;
}
