import { TASK_TYPE_LABELS, TASK_TYPES } from "@/features/tasks-management/constants/taskTypes";
import type { TaskType } from "@/features/tasks-management/types/quickAdd";
import type { TaskTypeSelectProps } from "@/features/tasks-management/types/taskFilters";
import { ComboBox } from "@/shared/components/ComboBox";

const OPTIONS = TASK_TYPES.map((type) => ({ value: type, label: TASK_TYPE_LABELS[type] }));

export function TaskTypeSelect({ value, onChange, disabled = false }: TaskTypeSelectProps) {
  return (
    <ComboBox
      value={value}
      onChange={(next) => next && onChange(next as TaskType)}
      options={OPTIONS}
      disabled={disabled}
      placeholder="Select type"
      listTitle="Select type"
      mode="value"
    />
  );
}
