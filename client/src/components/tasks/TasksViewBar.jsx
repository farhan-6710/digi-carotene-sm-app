import { TaskSavedViewsMenu } from "@/components/tasks/TaskSavedViewsMenu";
import { TaskSortSelect } from "@/components/tasks/TaskSortSelect";
import { TasksListControls } from "@/components/tasks/TasksListControls";
import { TasksViewSwitch } from "@/components/tasks/TasksViewSwitch";

/** How the tasks look: List or Board, sort, saved views and (List only) grouping and columns. */
export function TasksViewBar({ view, onViewChange, sort, onSortChange, savedViews, layout }) {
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
