import { ANY_DUE_FILTER, TASK_DUE_FILTER_LABELS } from "@/features/tasks-management/constants/taskFilters";
import type { TaskDueFilterId } from "@/features/tasks-management/types/taskFilters";
import type { FilterMenuOption } from "@/shared/types/filterControls";

/** Option values for a one-choice filter select: the "all" value first, then each option. */
export const selectValues = (allValue: string, options: FilterMenuOption[]): string[] => [allValue, ...options.map((option) => option.value)];

/** Label lookup for those values; the "all" value reads `allLabel`. */
export function selectLabel(allValue: string, allLabel: string, options: FilterMenuOption[]) {
  return (value: string): string =>
    value === allValue ? allLabel : (options.find((option) => option.value === value)?.label ?? value);
}

export const dueSelectLabel = (value: string): string =>
  value === ANY_DUE_FILTER ? "Any due date" : TASK_DUE_FILTER_LABELS[value as TaskDueFilterId];
