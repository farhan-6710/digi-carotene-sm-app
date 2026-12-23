import { FilterSelect } from "@/components/shared/FilterSelect";
import {
  DEFAULT_TASK_STATUS_FILTER,
  TASK_STATUS_FILTER_LABELS,
  TASK_STATUS_FILTERS,
} from "@/constants/tasks/taskStatusFilter";

const OPTIONS = TASK_STATUS_FILTERS.map((status) => ({ value: status, label: TASK_STATUS_FILTER_LABELS[status] }));

// Shows only the tasks of one status, above a list of tasks
export function TaskStatusFilter({ value, onChange, disabled = false }) {
  return (
    <FilterSelect
      label="Status"
      value={value}
      onChange={onChange}
      options={OPTIONS}
      isActive={value !== DEFAULT_TASK_STATUS_FILTER}
      disabled={disabled}
    />
  );
}
