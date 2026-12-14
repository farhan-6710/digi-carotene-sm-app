import { Link } from "react-router";

import { TaskMenu } from "@/features/tasks-management/components/TaskMenu";
import { TaskPrioritySelect } from "@/features/tasks-management/components/TaskPrioritySelect";
import { TaskTitle } from "@/features/tasks-management/components/TaskTitle";
import type { TaskHeaderProps } from "@/features/tasks-management/types/taskView";

export function TaskHeader(props: TaskHeaderProps) {
  const { taskKey, title, priority, isOverdue, canEdit, pagePath, onSave } = props;

  return (
    <header className="space-y-2">
      <p className="flex flex-wrap items-center gap-2 pr-10 text-xs text-muted-foreground">
        {taskKey}
        {pagePath ? (
          <Link to={pagePath} className="underline underline-offset-2 hover:text-foreground">
            Open full page
          </Link>
        ) : null}
        {isOverdue ? <span className="rounded-full bg-destructive/10 px-2 py-0.5 font-semibold text-destructive">Overdue</span> : null}
      </p>
      <TaskTitle title={title} canEdit={canEdit} onSave={(next) => onSave({ title: next }, { title })} />
      <div className="flex flex-wrap items-center gap-2">
        {canEdit ? (
          <div className="w-40">
            <TaskPrioritySelect value={priority} onChange={(next) => onSave({ priority: next }, { priority })} />
          </div>
        ) : null}
        <TaskMenu taskKey={taskKey} onDelete={props.onDelete} onDuplicate={props.onDuplicate} />
      </div>
    </header>
  );
}
