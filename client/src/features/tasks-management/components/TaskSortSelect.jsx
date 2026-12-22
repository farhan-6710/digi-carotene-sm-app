import { TASK_SORT_LABELS, TASK_SORTS } from "@/features/tasks-management/constants/taskSort";
import { FilterSelect } from "@/shared/components/FilterSelect";

/** Compact sort select for task lists. */
export function TaskSortSelect({ value, onChange, disabled = false }) {
  return (
    <FilterSelect
      label="Sort by"
      value={value}
      options={TASK_SORTS}
      optionLabel={(sort) => `Sort: ${TASK_SORT_LABELS[sort]}`}
      onChange={onChange}
      disabled={disabled}
    />
  );
}
