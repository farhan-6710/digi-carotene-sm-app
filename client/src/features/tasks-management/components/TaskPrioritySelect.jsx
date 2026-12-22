import { useMemo } from "react";

import {
  TASK_PRIORITY_LABELS,
  TASK_PRIORITIES,
} from "@/features/tasks-management/constants/taskPriorities";
import { ComboBox } from "@/shared/components/ComboBox";

export function TaskPrioritySelect({
  value,
  onChange,
  disabled = false,
}) {
  const options = useMemo(
    () =>
      TASK_PRIORITIES.map((priority) => ({
        value: priority,
        label: TASK_PRIORITY_LABELS[priority],
      })),
    [],
  );

  return (
    <ComboBox
      value={value}
      onChange={(next) => {
        if (next) {
          onChange(next);
        }
      }}
      options={options}
      disabled={disabled}
      placeholder="Select priority"
      listTitle="Select priority"
      mode="value"
    />
  );
}
