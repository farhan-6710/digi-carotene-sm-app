import { ANY_DUE_FILTER, TASK_DUE_FILTER_LABELS } from "@/features/tasks-management/constants/taskFilters";

/** Option values for a one-choice filter select: the "all" value first, then each option. */
export const selectValues = (allValue, options) => [allValue, ...options.map((option) => option.value)];

/** Label lookup for those values; the "all" value reads `allLabel`. */
export function selectLabel(allValue, allLabel, options) {
  return (value) =>
    value === allValue ? allLabel : (options.find((option) => option.value === value)?.label ?? value);
}

export const dueSelectLabel = (value) =>
  value === ANY_DUE_FILTER ? "Any due date" : TASK_DUE_FILTER_LABELS[value];
