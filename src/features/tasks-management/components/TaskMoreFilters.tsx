import { TASK_PRIORITY_FILTER_OPTIONS } from "@/features/tasks-management/constants/taskFilters";
import { TASKS_ALL_CLIENTS } from "@/features/tasks-management/constants/taskClientFilter";
import type { TaskMoreFiltersProps } from "@/features/tasks-management/types/tasksFilterBar";
import { selectLabel, selectValues } from "@/features/tasks-management/utils/taskFilterLabels";
import { FilterMenu } from "@/shared/components/FilterMenu";
import { FilterSelect } from "@/shared/components/FilterSelect";

/** The less used filters: inside the "Filters" popover on desktop and the sheet on a phone. */
export function TaskMoreFilters(props: TaskMoreFiltersProps) {
  const { advancedFilters: filters, onAdvancedFiltersChange: onChange, isLoading } = props;

  return (
    <>
      <FilterSelect
        label="Client"
        value={props.clientFilter}
        options={selectValues(TASKS_ALL_CLIENTS, props.clientOptions)}
        optionLabel={selectLabel(TASKS_ALL_CLIENTS, "All clients", props.clientOptions)}
        onChange={props.onClientFilterChange}
        isActive={props.clientFilter !== TASKS_ALL_CLIENTS}
        disabled={isLoading}
      />
      <FilterMenu label="Reviewer" options={props.reviewers} value={filters.reviewers} onChange={(reviewers) => onChange({ ...filters, reviewers })} disabled={isLoading} />
      <FilterMenu label="Raised by" options={props.people} value={filters.raisedBy} onChange={(raisedBy) => onChange({ ...filters, raisedBy })} disabled={isLoading} />
      <FilterMenu
        label="Priority"
        options={TASK_PRIORITY_FILTER_OPTIONS}
        value={filters.priorities}
        onChange={(priorities) => onChange({ ...filters, priorities })}
        disabled={isLoading}
      />
    </>
  );
}
