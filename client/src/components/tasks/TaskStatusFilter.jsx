import { useMemo } from "react";

import {
  TASK_STATUS_FILTERS,
  TASK_STATUS_FILTER_LABELS,
} from "@/constants/tasks/taskStatusFilter";
import { ComboBox } from "@/components/shared/ComboBox";

// Shows only the tasks of one status, above a list of tasks
export function TaskStatusFilter({
  value,
  onChange,
  disabled = false,
}) {
  const options = useMemo(
    () =>
      TASK_STATUS_FILTERS.map((filter) => ({
        value: filter,
        label: TASK_STATUS_FILTER_LABELS[filter],
      })),
    [],
  );

  return (
    <div className="w-full min-w-0 sm:w-[160px]">
      <ComboBox
        value={value}
        onChange={(next) => {
          if (next) {
            onChange(next);
          }
        }}
        options={options}
        disabled={disabled}
        placeholder="Filter by status"
        listTitle="Filter by status"
        mode="value"
      />
    </div>
  );
}
