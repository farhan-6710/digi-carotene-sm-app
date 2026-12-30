import { X } from "lucide-react";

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
import { TASK_PRIORITY_OPTIONS } from "@/constants/tasks/taskPriorities";
import { countTaskFilters } from "@/utils/tasks/taskPageFilters";

// The search, the filters and the order of the tasks. list: what useTaskListFilters returns. hasAssignee: show the
// filter of the people who do the tasks. groupSelect: on a phone and tablet the choice of groups stands here too
export function TasksFilterBar({ list, clientOptions, projectOptions, hasAssignee, groupSelect, isLoading }) {
  const { advancedFilters: filters, setAdvancedFilters } = list;
  const filterCount = countTaskFilters(list);

  return (
    <TableFilters
      activeCount={filterCount}
      search={
        <TableSearchInput value={list.searchQuery} onChange={list.setSearchQuery} placeholder="Search tasks" disabled={isLoading} />
      }
    >
      {/* On a low screen the many filters scroll */}
      <div className="-m-1 flex flex-col gap-3 p-1 *:w-full *:shrink-0 *:max-w-none md:max-h-[calc(var(--radix-popover-content-available-height)-2rem)] md:overflow-y-auto">
        {list.view === "board" ? null : <TaskStatusFilter value={list.statusFilter} onChange={list.setStatusFilter} />}
        <FilterSelect
          label="Due date"
          value={filters.due || ANY_DUE_FILTER}
          options={TASK_DUE_SELECT_OPTIONS}
          onChange={(due) => setAdvancedFilters({ ...filters, due: due === ANY_DUE_FILTER ? "" : due })}
          isActive={Boolean(filters.due)}
        />
        <PeriodPicker {...list.periodProps} presets={TASK_DATE_PRESETS} label="Due date range" />
        <TaskPeopleFilters filters={filters} onChange={setAdvancedFilters} hasAssignee={hasAssignee} />
        <FilterSelect
          label="Project"
          value={list.projectFilter}
          options={[{ value: TASKS_ALL_PROJECTS, label: "All" }, ...projectOptions]}
          onChange={list.setProjectFilter}
          isActive={list.projectFilter !== TASKS_ALL_PROJECTS}
        />
        <FilterSelect
          label="Client"
          value={list.clientFilter}
          options={[{ value: TASKS_ALL_CLIENTS, label: "All" }, ...clientOptions]}
          onChange={list.setClientFilter}
          isActive={list.clientFilter !== TASKS_ALL_CLIENTS}
        />
        <FilterMenu
          label="Priority"
          options={TASK_PRIORITY_OPTIONS}
          value={filters.priorities}
          onChange={(priorities) => setAdvancedFilters({ ...filters, priorities })}
        />
        <TaskSortSelect value={list.sort} onChange={list.setSort} />
        {groupSelect ? <div className="lg:hidden *:w-full *:max-w-none">{groupSelect}</div> : null}

        {/* Set by a view or an old link, so it can only be taken away here */}
        {list.tab === DEFAULT_TASK_TAB ? null : (
          <Button type="button" variant="outline" size="sm" className="border-primary" onClick={() => list.setTab(DEFAULT_TASK_TAB)}>
            {TASK_TAB_LABELS[list.tab]}
            <X aria-label="Remove" />
          </Button>
        )}
        {filterCount > 0 || list.searchQuery ? (
          <Button type="button" variant="ghost" size="sm" onClick={list.clearFilters}>
            Clear all
          </Button>
        ) : null}
      </div>
    </TableFilters>
  );
}
