import { TASK_COLUMN_CHOOSER_OPTIONS } from "@/features/tasks-management/constants/taskColumns";
import { TASK_GROUP_LABELS, TASK_GROUPS } from "@/features/tasks-management/constants/taskGrouping";
import type { TaskGroupId, TasksListControlsProps } from "@/features/tasks-management/types/taskList";
import { withTitleColumn } from "@/features/tasks-management/utils/taskListLayout";
import { ComboBox } from "@/shared/components/ComboBox";
import { MultiSelect } from "@/shared/components/MultiSelect";

const GROUP_OPTIONS = TASK_GROUPS.map((id) => ({ value: id, label: TASK_GROUP_LABELS[id] }));

/** Group-by and column choice for the List. */
export function TasksListControls({ groupBy, onGroupByChange, columnIds, onColumnIdsChange }: TasksListControlsProps) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <div className="w-full sm:w-[180px]">
        <ComboBox
          value={groupBy}
          onChange={(next) => next && onGroupByChange(next as TaskGroupId)}
          options={GROUP_OPTIONS}
          placeholder="Group by"
          listTitle="Group by"
          mode="value"
        />
      </div>
      <div className="hidden w-[180px] md:block">
        <MultiSelect
          value={columnIds.filter((id) => id !== "title")}
          onChange={(next) => onColumnIdsChange(withTitleColumn(next))}
          options={TASK_COLUMN_CHOOSER_OPTIONS}
          placeholder="Columns"
        />
      </div>
    </div>
  );
}
