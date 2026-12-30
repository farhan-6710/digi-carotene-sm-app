import { ComboBox } from "@/components/shared/ComboBox";
import { TASK_PRIORITY_OPTIONS } from "@/constants/tasks/taskPriorities";

// Picks the priority of a task or subtask
export function TaskPrioritySelect({ value, onChange, disabled = false }) {
  return (
    <ComboBox
      value={value}
      onChange={(next) => next && onChange(next)}
      options={TASK_PRIORITY_OPTIONS}
      disabled={disabled}
      placeholder="Select priority"
      listTitle="Select priority"
      mode="value"
    />
  );
}
