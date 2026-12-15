import { TASK_COLUMN_CHOOSER_OPTIONS } from "@/features/tasks-management/constants/taskColumns";
import { TASK_GROUP_LABELS, TASK_GROUPS } from "@/features/tasks-management/constants/taskGrouping";
import type { TaskColumnId, TasksListControlsProps } from "@/features/tasks-management/types/taskList";
import { withTitleColumn } from "@/features/tasks-management/utils/taskListLayout";
import { FilterMenu } from "@/shared/components/FilterMenu";
import { FilterSelect } from "@/shared/components/FilterSelect";

/** Group-by and column choice for the List (columns on desktop only; phones get cards). */
export function TasksListControls({ groupBy, onGroupByChange, columnIds, onColumnIdsChange }: TasksListControlsProps) {
  return (
    <>
      <FilterSelect label="Group by" value={groupBy} options={TASK_GROUPS} optionLabel={(id) => TASK_GROUP_LABELS[id]} onChange={onGroupByChange} />
      <div className="hidden md:block">
        <FilterMenu
          label="Columns"
          options={TASK_COLUMN_CHOOSER_OPTIONS}
          value={columnIds.filter((id) => id !== "title")}
          onChange={(next) => onColumnIdsChange(withTitleColumn(next as TaskColumnId[]))}
        />
      </div>
    </>
  );
}
