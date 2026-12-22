import { TASK_TYPE_OPTIONS } from "@/features/tasks-management/constants/taskTypes";
import { ComboBox } from "@/shared/components/ComboBox";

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
