import { Maximize2, Pencil } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

import { TaskMenu } from "@/features/tasks-management/components/TaskMenu";
import { TaskStatusBadge } from "@/features/tasks-management/components/TaskStatusBadge";
import { TaskTitle } from "@/features/tasks-management/components/TaskTitle";
import { TASK_PRIORITIES, TASK_PRIORITY_LABELS } from "@/features/tasks-management/constants/taskPriorities";
import type { TaskFieldPatch, TaskHeaderProps } from "@/features/tasks-management/types/taskView";
import { FilterSelect } from "@/shared/components/FilterSelect";
import { LoadingSpinner } from "@/shared/components/LoadingSpinner";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

/** Key, status and the menu on top; the title; then one row of actions with priority on the right. */
export function TaskHeader(props: TaskHeaderProps) {
  const { taskKey, title, status, priority, isOverdue, canEdit, pagePath, onSave } = props;
  /** A field save in flight: shows the new value with a spinner until the task reloads. */
  const [pending, setPending] = useState<TaskFieldPatch | null>(null);

  const saveField = async (patch: TaskFieldPatch, previous: TaskFieldPatch) => {
    setPending(patch);
    try {
      await onSave(patch, previous);
    } finally {
      setPending(null);
    }
  };

  return (
    <header className="space-y-3">
      <div className={cn("flex items-center gap-2", pagePath && "pr-10")}>
        <span className="rounded-md border border-border px-1.5 py-0.5 text-xs font-semibold text-muted-foreground">{taskKey}</span>
        <TaskStatusBadge status={status} />
        {isOverdue ? <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-semibold text-destructive">Overdue</span> : null}
        <div className="ml-auto flex items-center gap-1">
          {pagePath ? (
            <Button asChild variant="ghost" size="icon-sm" title="Open full page">
              <Link to={pagePath} aria-label="Open full page">
                <Maximize2 />
              </Link>
            </Button>
          ) : null}
          <TaskMenu taskKey={taskKey} onDelete={props.onDelete} onDuplicate={props.onDuplicate} />
        </div>
      </div>
      <TaskTitle title={pending?.title ?? title} canEdit={canEdit && !pending} isSaving={Boolean(pending?.title)} onSave={(next) => saveField({ title: next }, { title })} />
      <div className="flex flex-wrap items-center gap-2">
        {props.actions}
        {props.onEdit ? (
          <Button type="button" variant="outline" size="sm" onClick={props.onEdit}>
            <Pencil /> Edit
          </Button>
        ) : null}
        {canEdit ? (
          <div className="flex items-center gap-2 sm:ml-auto">
            {pending?.priority ? <span role="status" aria-label="Saving priority"><LoadingSpinner size="sm" /></span> : null}
            <FilterSelect
              label="Priority"
              value={pending?.priority ?? priority}
              disabled={Boolean(pending)}
              options={TASK_PRIORITIES}
              optionLabel={(id) => `Priority: ${TASK_PRIORITY_LABELS[id]}`}
              onChange={(next) => void saveField({ priority: next }, { priority })}
            />
          </div>
        ) : null}
      </div>
    </header>
  );
}
