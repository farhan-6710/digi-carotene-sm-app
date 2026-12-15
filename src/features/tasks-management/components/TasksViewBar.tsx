import { TaskSavedViewsMenu } from "@/features/tasks-management/components/TaskSavedViewsMenu";
import { TasksListControls } from "@/features/tasks-management/components/TasksListControls";
import { TasksViewSwitch } from "@/features/tasks-management/components/TasksViewSwitch";
import type { TasksViewBarProps } from "@/features/tasks-management/types/taskViews";

/** List or Board, saved views, and (for the List) grouping and columns. */
export function TasksViewBar({ view, onViewChange, savedViews, layout }: TasksViewBarProps) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2">
        <TasksViewSwitch value={view} onChange={onViewChange} />
        <TaskSavedViewsMenu
          views={savedViews.views}
          teamMemberId={savedViews.teamMemberId}
          canDeleteShared={savedViews.canDeleteShared}
          isSaving={savedViews.isSaving}
          onApply={savedViews.apply}
          onSave={savedViews.save}
          onDelete={savedViews.remove}
        />
      </div>
      {view === "list" ? (
        <TasksListControls
          groupBy={layout.groupBy}
          onGroupByChange={layout.setGroupBy}
          columnIds={layout.columnIds}
          onColumnIdsChange={layout.setColumnIds}
        />
      ) : null}
    </div>
  );
}
