import { TaskSavedViewsMenu } from "@/features/tasks-management/components/TaskSavedViewsMenu";
import { TaskSortSelect } from "@/features/tasks-management/components/TaskSortSelect";
import { TasksListControls } from "@/features/tasks-management/components/TasksListControls";
import { TasksViewSwitch } from "@/features/tasks-management/components/TasksViewSwitch";
import type { TasksViewBarProps } from "@/features/tasks-management/types/taskViews";

/** How the tasks look: List or Board, sort, saved views and (List only) grouping and columns. */
export function TasksViewBar({ view, onViewChange, sort, onSortChange, savedViews, layout }: TasksViewBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <TasksViewSwitch value={view} onChange={onViewChange} />
      <TaskSortSelect value={sort} onChange={onSortChange} />
      <TaskSavedViewsMenu
        views={savedViews.views}
        teamMemberId={savedViews.teamMemberId}
        canDeleteShared={savedViews.canDeleteShared}
        isSaving={savedViews.isSaving}
        onApply={savedViews.apply}
        onSave={savedViews.save}
        onDelete={savedViews.remove}
      />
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
