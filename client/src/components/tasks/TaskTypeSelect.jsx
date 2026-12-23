import { TASK_TYPE_OPTIONS } from "@/constants/tasks/taskTypes";
import { ComboBox } from "@/components/shared/ComboBox";

// Picks the type of a task
export function TaskTypeSelect({ value, onChange, disabled = false }) {
  return (
    <ComboBox
      value={value}
      onChange={(next) => next && onChange(next)}
      options={TASK_TYPE_OPTIONS}
      disabled={disabled}
      placeholder="Select type"
      listTitle="Select type"
      mode="value"
    />
  );
}
