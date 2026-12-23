import { X } from "lucide-react";

import { TaskMoreFilters } from "@/components/tasks/TaskMoreFilters";
import {
  ANY_DUE_FILTER,
  TASK_DUE_SELECT_OPTIONS,
  VISIBLE_FILTER_COUNT,
  TASKS_ALL_PROJECTS,
  ME_FILTER_VALUE,
} from "@/constants/tasks/taskFilters";
import {
  DEFAULT_TASK_STATUS_FILTER,
  TASK_STATUS_FILTER_LABELS,
  TASK_STATUS_FILTERS,
} from "@/constants/tasks/taskStatusFilter";
import { DEFAULT_TASK_TAB, TASK_TAB_LABELS } from "@/constants/tasks/taskTabs";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePickerOptions } from "@/hooks/shared/usePickerOptions";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { countTaskFilters } from "@/utils/tasks/taskFilterCounts";
import { dueSelectLabel, selectLabel, selectValues } from "@/utils/tasks/taskFilterLabels";
import { FilterMenu } from "@/components/shared/FilterMenu";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { TableFilters } from "@/components/shared/TableFilters";
import { TableSearchInput } from "@/components/shared/TableSearchInput";
import { Button } from "@/components/ui/button";

// Search, the four everyday filters, the rest behind "Filters", and Clear all. `list`: what useTaskListFilters
// returns
export function TasksFilterBar({ list, clientOptions, projectOptions, isLoading }) {
  const { advancedFilters: filters, setAdvancedFilters: onChange } = list;
  const members = usePickerOptions(QUERY_KEYS.TEAM_MEMBERS, fetchTeamMembers);
  const people = [
    { value: ME_FILTER_VALUE, label: "Me" },
    ...members.items.map((member) => ({ value: member.id, label: member.member_name })),
  ];
  const counts = countTaskFilters(list);
  const hasScope = list.tab !== DEFAULT_TASK_TAB;

  return (
    <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center md:w-auto">
      <TableFilters
        title="Task filters"
        className="min-w-0"
        activeCount={counts.primary + counts.more + (hasScope ? 1 : 0)}
        filterCount={VISIBLE_FILTER_COUNT}
        moreActiveCount={counts.more}
        more={
          <TaskMoreFilters
            list={list}
            clientOptions={clientOptions}
            people={people}
            onPeopleOpenChange={members.onOpenChange}
            isLoading={isLoading}
          />
        }
        search={
          <TableSearchInput value={list.searchQuery} onChange={list.setSearchQuery} placeholder="Search tasks" disabled={isLoading} />
        }
      >
        {list.view === "board" ? null : (
          <FilterSelect
            label="Status"
            value={list.statusFilter}
            options={TASK_STATUS_FILTERS}
            optionLabel={(id) => `Status: ${TASK_STATUS_FILTER_LABELS[id]}`}
            onChange={list.setStatusFilter}
            isActive={list.statusFilter !== DEFAULT_TASK_STATUS_FILTER}
            disabled={isLoading}
          />
        )}
        <FilterMenu
          label="Assignee"
          options={people}
          value={filters.assignees}
          onChange={(assignees) => onChange({ ...filters, assignees })}
          onOpenChange={members.onOpenChange}
          disabled={isLoading}
        />
        <FilterSelect
          label="Project"
          value={list.projectFilter}
          options={selectValues(TASKS_ALL_PROJECTS, projectOptions)}
          optionLabel={selectLabel(TASKS_ALL_PROJECTS, "All projects", projectOptions)}
          onChange={list.setProjectFilter}
          isActive={list.projectFilter !== TASKS_ALL_PROJECTS}
          disabled={isLoading}
        />
        <FilterSelect
          label="Due"
          value={filters.due || ANY_DUE_FILTER}
          options={TASK_DUE_SELECT_OPTIONS}
          optionLabel={dueSelectLabel}
          onChange={(due) => onChange({ ...filters, due: due === ANY_DUE_FILTER ? "" : due })}
          isActive={Boolean(filters.due)}
          disabled={isLoading}
        />
        {hasScope ? (
          <Button type="button" variant="outline" size="sm" className="h-8 rounded-lg border-primary bg-primary/10 text-xs text-primary" onClick={() => list.setTab(DEFAULT_TASK_TAB)}>
            {TASK_TAB_LABELS[list.tab]}
            <X className="size-3.5" aria-label="Remove" />
          </Button>
        ) : null}
      </TableFilters>
      {counts.total > 0 ? (
        <Button type="button" variant="ghost" size="sm" className="h-8 text-xs" onClick={list.clearFilters}>
          Clear all
        </Button>
      ) : null}
    </div>
  );
}
