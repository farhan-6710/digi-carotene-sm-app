import { TaskSavedViewsMenu } from "@/components/tasks/TaskSavedViewsMenu";
import { TasksListControls } from "@/components/tasks/TasksListControls";
import { TaskSortSelect } from "@/components/tasks/TaskSortSelect";
import { TasksViewSwitch } from "@/components/tasks/TasksViewSwitch";

/** How the tasks look: List or Board, sort, saved views and (List only) grouping and columns. */
export function TasksViewBar({ list, layout }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <TasksViewSwitch value={list.view} onChange={list.setView} />
      <TaskSortSelect value={list.sort} onChange={list.setSort} />
      <TaskSavedViewsMenu />
      {list.view === "list" ? (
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
