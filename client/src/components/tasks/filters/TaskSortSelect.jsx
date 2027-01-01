import { TASK_SORT_LABELS, TASK_SORTS } from "@/constants/tasks/taskSort";
import { FilterSelect } from "@/components/shared/FilterSelect";

// What a list of tasks is sorted by. defaultValue: only where another order counts as a filter that is on
export function TaskSortSelect({ value, onChange, defaultValue, disabled = false }) {
  return (
    <FilterSelect
      label="Sort"
      value={value}
      options={TASK_SORTS.map((sort) => ({ value: sort, label: TASK_SORT_LABELS[sort] }))}
      onChange={onChange}
      defaultValue={defaultValue}
      disabled={disabled}
    />
  );
}
