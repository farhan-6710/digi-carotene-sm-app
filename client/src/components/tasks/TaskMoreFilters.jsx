import { TASK_PRIORITY_FILTER_OPTIONS } from "@/constants/tasks/taskFilters";
import { TASKS_ALL_CLIENTS } from "@/constants/tasks/taskClientFilter";
import { selectLabel, selectValues } from "@/utils/tasks/taskFilterLabels";
import { FilterMenu } from "@/components/shared/FilterMenu";
import { FilterSelect } from "@/components/shared/FilterSelect";

/** The less used filters: inside the "Filters" popover on desktop and the sheet on a phone. */
export function TaskMoreFilters({ list, clientOptions, people, reviewers, isLoading }) {
  const { advancedFilters: filters, setAdvancedFilters: onChange } = list;

  return (
    <>
      <FilterSelect
        label="Client"
        value={list.clientFilter}
        options={selectValues(TASKS_ALL_CLIENTS, clientOptions)}
        optionLabel={selectLabel(TASKS_ALL_CLIENTS, "All clients", clientOptions)}
        onChange={list.setClientFilter}
        isActive={list.clientFilter !== TASKS_ALL_CLIENTS}
        disabled={isLoading}
      />
      <FilterMenu label="Reviewer" options={reviewers} value={filters.reviewers} onChange={(reviewers) => onChange({ ...filters, reviewers })} disabled={isLoading} />
      <FilterMenu label="Raised by" options={people} value={filters.raisedBy} onChange={(raisedBy) => onChange({ ...filters, raisedBy })} disabled={isLoading} />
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
