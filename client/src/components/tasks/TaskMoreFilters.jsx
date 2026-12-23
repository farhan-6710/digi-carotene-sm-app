import { NO_REVIEWER_VALUE, TASK_PRIORITY_FILTER_OPTIONS, TASKS_ALL_CLIENTS } from "@/constants/tasks/taskFilters";
import { FilterMenu } from "@/components/shared/FilterMenu";
import { FilterSelect } from "@/components/shared/FilterSelect";

// The less used filters of the tasks: client, reviewer, who raised it and priority
export function TaskMoreFilters({ list, clientOptions, people, onPeopleOpenChange, isLoading }) {
  const { advancedFilters: filters, setAdvancedFilters: onChange } = list;

  return (
    <>
      <FilterSelect
        label="Client"
        value={list.clientFilter}
        options={[{ value: TASKS_ALL_CLIENTS, label: "All" }, ...clientOptions]}
        onChange={list.setClientFilter}
        isActive={list.clientFilter !== TASKS_ALL_CLIENTS}
        disabled={isLoading}
      />
      <FilterMenu
        label="Reviewer"
        options={[{ value: NO_REVIEWER_VALUE, label: "No reviewer" }, ...people]}
        value={filters.reviewers}
        onChange={(reviewers) => onChange({ ...filters, reviewers })}
        onOpenChange={onPeopleOpenChange}
        disabled={isLoading}
      />
      <FilterMenu
        label="Raised by"
        options={people}
        value={filters.raisedBy}
        onChange={(raisedBy) => onChange({ ...filters, raisedBy })}
        onOpenChange={onPeopleOpenChange}
        disabled={isLoading}
      />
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
