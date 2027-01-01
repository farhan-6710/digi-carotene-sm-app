import { useEffect, useMemo } from "react";

import { FilterSelect } from "@/components/shared/FilterSelect";
import { TasksFilterBar } from "@/components/tasks/filters/TasksFilterBar";
import { TasksListMenu } from "@/components/tasks/filters/TasksListMenu";
import { TASKS_ALL_PROJECTS } from "@/constants/tasks/taskFilters";
import { TASK_GROUP_LABELS, TASK_GROUPS } from "@/constants/tasks/taskLayout";
import { filterTasksByClient, getClientOptions, getProjectOptions } from "@/utils/tasks/taskProjectFilters";

const GROUP_OPTIONS = TASK_GROUPS.map((id) => ({ value: id, label: TASK_GROUP_LABELS[id] }));

// The search, Filter, Group and More above the tasks. page: "my" or "all". tasks: all of the page, before the filters.
// list: what useTaskListFilters returns. layout: what useTaskListLayout returns
export function TasksToolbar({ page, tasks, tasksQuery, list, layout }) {
  const { projectFilter, setProjectFilter, clientFilter } = list;
  const isBoard = list.view === "board";

  // The clients and projects to choose from are those of the tasks
  const clientOptions = useMemo(() => getClientOptions(tasks), [tasks]);
  const projectOptions = useMemo(() => getProjectOptions(filterTasksByClient(tasks, clientFilter)), [tasks, clientFilter]);

  // A project that is not in the list any more would hide everything, so go back to all projects
  const isUnknownProject =
    tasksQuery.isSuccess && projectFilter !== TASKS_ALL_PROJECTS && !projectOptions.some((option) => option.value === projectFilter);
  useEffect(() => {
    if (isUnknownProject) setProjectFilter(TASKS_ALL_PROJECTS);
  }, [isUnknownProject, setProjectFilter]);

  const groupProps = { label: "Group", value: layout.groupBy, options: GROUP_OPTIONS, onChange: layout.setGroupBy };

  return (
    <div className="flex w-full min-w-0 items-center gap-controls">
      <TasksFilterBar
        list={list}
        clientOptions={clientOptions}
        projectOptions={projectOptions}
        hasAssignee={page === "all" || list.advancedFilters.assignees.length > 0}
        groupSelect={isBoard ? null : <FilterSelect {...groupProps} />}
        isLoading={tasksQuery.isPending}
      />
      <div className="hidden lg:block">{isBoard ? null : <FilterSelect hasNameInside {...groupProps} />}</div>
      <div className="ml-auto">
        <TasksListMenu page={page} layout={layout} isBoard={isBoard} />
      </div>
    </div>
  );
}
