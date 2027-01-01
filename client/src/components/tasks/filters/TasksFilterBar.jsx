import { X } from "lucide-react";

import { FilterField } from "@/components/shared/FilterField";
import { FilterMenu } from "@/components/shared/FilterMenu";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { PeriodPicker } from "@/components/shared/PeriodPicker";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { TaskPeopleFilters } from "@/components/tasks/filters/TaskPeopleFilters";
import { TaskSortSelect } from "@/components/tasks/filters/TaskSortSelect";
import { TaskStatusFilter } from "@/components/tasks/filters/TaskStatusFilter";
import { Button } from "@/components/ui/button";
import {
  ANY_DUE_FILTER,
  TASK_DATE_PRESETS,
  TASK_DUE_SELECT_OPTIONS,
  TASKS_ALL_CLIENTS,
  TASKS_ALL_PROJECTS,
  DEFAULT_TASK_TAB,
  TASK_TAB_LABELS,
} from "@/constants/tasks/taskFilters";
import { FILTER_ON_CLASS } from "@/constants/shared/formStyles";
import { TASK_PRIORITY_OPTIONS } from "@/constants/tasks/taskPriorities";
import { cn } from "@/lib/utils";
import { countTaskFilters } from "@/utils/tasks/taskPageFilters";

// The search, the filters and the order of the tasks. list: what useTaskListFilters returns. hasAssignee: show the
// filter of the people who do the tasks. groupSelect: on a phone and tablet the choice of groups stands here too
export function TasksFilterBar({ list, clientOptions, projectOptions, hasAssignee, groupSelect, isLoading }) {
  const { advancedFilters: filters, setAdvancedFilters } = list;

  return (
    <TableFilters
      activeCount={countTaskFilters(list)}
      onClear={list.clearFilters}
      search={
        <TableSearchInput value={list.searchQuery} onChange={list.setSearchQuery} placeholder="Search tasks" disabled={isLoading} />
      }
    >
      {list.view === "board" ? null : <TaskStatusFilter value={list.statusFilter} onChange={list.setStatusFilter} />}
      <FilterSelect
        label="Due date"
        value={filters.due || ANY_DUE_FILTER}
        options={TASK_DUE_SELECT_OPTIONS}
        onChange={(due) => setAdvancedFilters({ ...filters, due: due === ANY_DUE_FILTER ? "" : due })}
        defaultValue={ANY_DUE_FILTER}
      />
      <FilterField label="Due date range" onClear={list.range ? list.showAllDates : undefined}>
        <PeriodPicker
          {...list.periodProps}
          presets={TASK_DATE_PRESETS}
          label="Due date range"
          size="default"
          isActive={Boolean(list.range)}
        />
      </FilterField>
      <TaskPeopleFilters filters={filters} onChange={setAdvancedFilters} hasAssignee={hasAssignee} />
      <FilterSelect
        label="Project"
        value={list.projectFilter}
        options={[{ value: TASKS_ALL_PROJECTS, label: "All" }, ...projectOptions]}
        onChange={list.setProjectFilter}
        defaultValue={TASKS_ALL_PROJECTS}
      />
      <FilterSelect
        label="Client"
        value={list.clientFilter}
        options={[{ value: TASKS_ALL_CLIENTS, label: "All" }, ...clientOptions]}
        onChange={list.setClientFilter}
        defaultValue={TASKS_ALL_CLIENTS}
      />
      <FilterMenu
        label="Priority"
        options={TASK_PRIORITY_OPTIONS}
        value={filters.priorities}
        onChange={(priorities) => setAdvancedFilters({ ...filters, priorities })}
      />
      <TaskSortSelect value={list.sort} onChange={list.setSort} />
      {groupSelect ? <div className="lg:hidden">{groupSelect}</div> : null}

      {/* Set by a view or an old link, so it can only be taken away here */}
      {list.tab === DEFAULT_TASK_TAB ? null : (
        <Button
          type="button"
          variant="outline"
          className={cn("justify-between px-2.5 font-normal", FILTER_ON_CLASS)}
          onClick={() => list.setTab(DEFAULT_TASK_TAB)}
        >
          {TASK_TAB_LABELS[list.tab]}
          <X aria-label="Remove" />
        </Button>
      )}
    </TableFilters>
  );
}
