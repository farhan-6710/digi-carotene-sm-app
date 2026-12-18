import { X } from "lucide-react";

import { TaskMoreFilters } from "@/features/tasks-management/components/TaskMoreFilters";
import { ANY_DUE_FILTER, TASK_DUE_SELECT_OPTIONS, VISIBLE_FILTER_COUNT } from "@/features/tasks-management/constants/taskFilters";
import { TASKS_ALL_PROJECTS } from "@/features/tasks-management/constants/taskProjectFilter";
import {
  DEFAULT_TASK_STATUS_FILTER,
  TASK_STATUS_FILTER_LABELS,
  TASK_STATUS_FILTERS,
} from "@/features/tasks-management/constants/taskStatusFilter";
import { DEFAULT_TASK_TAB, TASK_TAB_LABELS } from "@/features/tasks-management/constants/taskTabs";
import { useTaskFilterPeople } from "@/features/tasks-management/hooks/useTaskFilterPeople";
import type { TaskDueFilterId } from "@/features/tasks-management/types/taskFilters";
import type { TasksFilterBarProps } from "@/features/tasks-management/types/tasksFilterBar";
import { countTaskFilters } from "@/features/tasks-management/utils/taskFilterCounts";
import { dueSelectLabel, selectLabel, selectValues } from "@/features/tasks-management/utils/taskFilterLabels";
import { FilterMenu } from "@/shared/components/FilterMenu";
import { FilterSelect } from "@/shared/components/FilterSelect";
import { ListingFiltersChrome } from "@/shared/components/ListingFiltersChrome";
import { ListingSearchInput } from "@/shared/components/ListingSearchInput";
import { Button } from "@/shared/ui/button";

/** Search, the four everyday filters, the rest behind "Filters", and Clear all. Shared by List and Board. */
export function TasksFilterBar(props: TasksFilterBarProps) {
  const { isLoading, advancedFilters: filters, onAdvancedFiltersChange: onChange } = props;
  const people = useTaskFilterPeople();
  const counts = countTaskFilters(props);
  const hasScope = props.tab !== DEFAULT_TASK_TAB;

  return (
    <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center md:w-auto">
      <ListingFiltersChrome
        title="Task filters"
        className="min-w-0"
        activeCount={counts.primary + counts.more + (hasScope ? 1 : 0)}
        filterCount={VISIBLE_FILTER_COUNT}
        moreActiveCount={counts.more}
        more={<TaskMoreFilters {...props} {...people} />}
        search={
          <ListingSearchInput value={props.searchQuery} onChange={props.onSearchQueryChange} placeholder="Search tasks" disabled={isLoading} />
        }
      >
        {props.hideStatusFilter ? null : (
          <FilterSelect
            label="Status"
            value={props.statusFilter}
            options={TASK_STATUS_FILTERS}
            optionLabel={(id) => `Status: ${TASK_STATUS_FILTER_LABELS[id]}`}
            onChange={props.onStatusFilterChange}
            isActive={props.statusFilter !== DEFAULT_TASK_STATUS_FILTER}
            disabled={isLoading}
          />
        )}
        <FilterMenu label="Assignee" options={people.people} value={filters.assignees} onChange={(assignees) => onChange({ ...filters, assignees })} disabled={isLoading} />
        <FilterSelect
          label="Project"
          value={props.projectFilter}
          options={selectValues(TASKS_ALL_PROJECTS, props.projectOptions)}
          optionLabel={selectLabel(TASKS_ALL_PROJECTS, "All projects", props.projectOptions)}
          onChange={props.onProjectFilterChange}
          isActive={props.projectFilter !== TASKS_ALL_PROJECTS}
          disabled={isLoading}
        />
        <FilterSelect
          label="Due"
          value={filters.due || ANY_DUE_FILTER}
          options={TASK_DUE_SELECT_OPTIONS}
          optionLabel={dueSelectLabel}
          onChange={(due) => onChange({ ...filters, due: due === ANY_DUE_FILTER ? "" : (due as TaskDueFilterId) })}
          isActive={Boolean(filters.due)}
          disabled={isLoading}
        />
        {hasScope ? (
          <Button type="button" variant="outline" size="sm" className="h-8 rounded-lg border-primary bg-primary/10 text-xs text-primary" onClick={() => props.onTabChange(DEFAULT_TASK_TAB)}>
            {TASK_TAB_LABELS[props.tab]}
            <X className="size-3.5" aria-label="Remove" />
          </Button>
        ) : null}
      </ListingFiltersChrome>
      {counts.total > 0 ? (
        <Button type="button" variant="ghost" size="sm" className="h-8 text-xs" onClick={props.onClearAll}>
          Clear all
        </Button>
      ) : null}
    </div>
  );
}
