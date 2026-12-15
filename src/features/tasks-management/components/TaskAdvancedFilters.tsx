import { useMemo } from "react";

import {
  ME_FILTER_VALUE,
  NO_REVIEWER_VALUE,
  TASK_DUE_FILTER_LABELS,
  TASK_DUE_FILTERS,
  TASK_PRIORITY_FILTER_OPTIONS,
} from "@/features/tasks-management/constants/taskFilters";
import type { TaskAdvancedFiltersProps, TaskDueFilterId } from "@/features/tasks-management/types/taskFilters";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { ComboBox } from "@/shared/components/ComboBox";
import { MultiSelect } from "@/shared/components/MultiSelect";
import { useLazyEntityList } from "@/shared/hooks/useLazyEntityList";

const WIDTH = "w-full min-w-0 sm:w-[170px]";

export function TaskAdvancedFilters({ filters, onChange, disabled = false }: TaskAdvancedFiltersProps) {
  const { items: members, isLoading } = useLazyEntityList(fetchTeamMembers, { preload: true });
  const people = useMemo(
    () => [
      { value: ME_FILTER_VALUE, label: "Me" },
      ...members.map((member) => ({ value: member.id, label: member.member_name })),
    ],
    [members],
  );
  const reviewers = useMemo(() => [{ value: NO_REVIEWER_VALUE, label: "No reviewer" }, ...people], [people]);
  const dueOptions = useMemo(
    () => [{ value: "", label: "Any due date" }, ...TASK_DUE_FILTERS.map((id) => ({ value: id, label: TASK_DUE_FILTER_LABELS[id] }))],
    [],
  );
  const shared = { options: people, isLoading, disabled };

  return (
    <>
      <div className={WIDTH}>
        <MultiSelect {...shared} value={filters.assignees} placeholder="Assignee" onChange={(assignees) => onChange({ ...filters, assignees })} />
      </div>
      <div className={WIDTH}>
        <MultiSelect {...shared} options={reviewers} value={filters.reviewers} placeholder="Reviewer" onChange={(reviewers) => onChange({ ...filters, reviewers })} />
      </div>
      <div className={WIDTH}>
        <MultiSelect {...shared} value={filters.raisedBy} placeholder="Raised by" onChange={(raisedBy) => onChange({ ...filters, raisedBy })} />
      </div>
      <div className={WIDTH}>
        <MultiSelect
          options={TASK_PRIORITY_FILTER_OPTIONS}
          value={filters.priorities}
          placeholder="Priority"
          disabled={disabled}
          onChange={(priorities) => onChange({ ...filters, priorities })}
        />
      </div>
      <div className={WIDTH}>
        <ComboBox
          value={filters.due}
          onChange={(due) => onChange({ ...filters, due: (due ?? "") as TaskDueFilterId | "" })}
          options={dueOptions}
          disabled={disabled}
          placeholder="Due"
          listTitle="Filter by due date"
          mode="value"
        />
      </div>
    </>
  );
}
