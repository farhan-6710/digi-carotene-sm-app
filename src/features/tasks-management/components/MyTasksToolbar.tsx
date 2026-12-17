import { TasksViewSwitch } from "@/features/tasks-management/components/TasksViewSwitch";
import { ViewAsPicker } from "@/features/tasks-management/components/ViewAsPicker";
import type { MyTasksToolbarProps } from "@/features/tasks-management/types/myTasks";
import { cn } from "@/shared/lib/utils";

const count = (props: MyTasksToolbarProps, id: string) => props.sections.find((section) => section.id === id)?.tasks.length ?? 0;

/** One line on what needs doing now, and (for managers) whose tasks are shown. */
export function MyTasksToolbar(props: MyTasksToolbarProps) {
  const overdue = count(props, "overdue");
  const today = count(props, "today");
  const review = count(props, "review");

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className={cn("text-sm text-muted-foreground", props.isLoading && "invisible")}>
        <span className={cn(overdue > 0 && "font-semibold text-destructive")}>{overdue} overdue</span>
        {" · "}
        <span className="font-medium text-foreground">{today} due today</span>
        {review > 0 ? ` · ${review} to review` : ""}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <TasksViewSwitch value={props.view} onChange={props.onViewChange} />
        {props.viewAs ? <ViewAsPicker {...props.viewAs} /> : null}
      </div>
    </div>
  );
}
