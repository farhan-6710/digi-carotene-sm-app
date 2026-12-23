import { TASK_COLUMN_CHOOSER_OPTIONS } from "@/constants/tasks/taskColumns";
import { TASK_GROUP_LABELS, TASK_GROUPS } from "@/constants/tasks/taskGrouping";
import { withTitleColumn } from "@/utils/tasks/taskListLayout";
import { FilterMenu } from "@/components/shared/FilterMenu";
import { FilterSelect } from "@/components/shared/FilterSelect";

// Group-by and column choice for the List (columns on desktop only; phones get cards)
export function TasksListControls({ groupBy, onGroupByChange, columnIds, onColumnIdsChange }) {
  return (
    <>
      <FilterSelect
        label="Group"
        value={groupBy}
        options={TASK_GROUPS.map((id) => ({ value: id, label: TASK_GROUP_LABELS[id] }))}
        onChange={onGroupByChange}
      />
      <div className="hidden md:block">
        <FilterMenu
          label="Columns"
          options={TASK_COLUMN_CHOOSER_OPTIONS}
          value={columnIds.filter((id) => id !== "title")}
          onChange={(next) => onColumnIdsChange(withTitleColumn(next))}
        />
      </div>
    </>
  );
}
