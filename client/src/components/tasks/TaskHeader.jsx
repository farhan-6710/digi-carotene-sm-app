import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Maximize2, Pencil } from "lucide-react";
import { Link } from "react-router";

import { FilterSelect } from "@/components/shared/FilterSelect";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { TaskActions } from "@/components/tasks/TaskActions";
import { TaskMenu } from "@/components/tasks/TaskMenu";
import { TaskStatusBadge } from "@/components/tasks/TaskStatusBadge";
import { TaskTitle } from "@/components/tasks/TaskTitle";
import { Button } from "@/components/ui/button";
import { buildSubtaskDetailPath, buildTaskDetailPath } from "@/constants/routes/tasksRoutes";
import { TASK_PRIORITIES, TASK_PRIORITY_LABELS } from "@/constants/tasks/taskPriorities";
import { cn } from "@/lib/utils";
import { updateTask } from "@/services/tasks/tasksService";
import { showToast } from "@/utils/shared/showToast";
import { refreshTasks } from "@/utils/tasks/refreshTasks";
import { isTaskOverdue } from "@/utils/tasks/rescheduleUtils";

// The top of an open task or subtask: key, status and menu; the title; then the actions with the priority on the right.
// Title and priority save at once
export function TaskHeader({ task, isDrawer, canEdit, onEdit, onDeleted }) {
  const queryClient = useQueryClient();
  const pagePath = task.parent_id ? buildSubtaskDetailPath(task.parent_id, task.id) : buildTaskDetailPath(task.key);

  // Save the title or priority using the tasks API. previous: what "Undo" puts back
  const saveMutation = useMutation({
    mutationFn: ({ changes }) => updateTask(task.id, changes),
    onSuccess: async (_answer, { previous }) => {
      await refreshTasks(queryClient);
      if (!previous) return;
      const undo = { label: "Undo", onClick: () => saveMutation.mutate({ changes: previous }) };
      showToast("success", "Saved.", { action: undo });
    },
    onError: (error) => showToast("error", error.message),
  });

  // The new value is on screen while it saves. After a failure the old one is back
  const isSaving = saveMutation.isPending;
  const saving = isSaving ? saveMutation.variables.changes : {};

  // With the version, a task that someone else changed is left alone
  function save(changes, previous) {
    saveMutation.mutate({ changes: { ...changes, version: task.version }, previous });
  }

  return (
    <header className="space-y-3">
      <div className={cn("flex items-center gap-2", isDrawer && "pr-10")}>
        <span className="rounded-md border border-border px-1.5 py-0.5 text-xs font-semibold text-muted-foreground">
          {task.key}
        </span>
        <TaskStatusBadge status={task.status} />
        {isTaskOverdue(task, new Date()) ? (
          <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-semibold text-destructive">
            Overdue
          </span>
        ) : null}
        <div className="ml-auto flex items-center gap-1">
          {isDrawer ? (
            <Button asChild variant="ghost" size="icon-sm" title="Open full page">
              <Link to={pagePath} aria-label="Open full page">
                <Maximize2 />
              </Link>
            </Button>
          ) : null}
          <TaskMenu task={task} canDelete={canEdit} onDeleted={onDeleted} />
        </div>
      </div>
      <TaskTitle
        isDrawer={isDrawer}
        title={saving.title ?? task.title}
        canEdit={canEdit && !isSaving}
        isSaving={Boolean(saving.title)}
        onSave={(title) => save({ title }, { title: task.title })}
      />
      <div className="flex flex-wrap items-center gap-2">
        <TaskActions task={task} />
        {canEdit ? (
          <>
            <Button type="button" variant="outline" onClick={onEdit}>
              <Pencil /> Edit
            </Button>
            <div className="flex items-center gap-2 sm:ml-auto">
              {saving.priority ? (
                <span role="status" aria-label="Saving priority">
                  <LoadingSpinner size="sm" />
                </span>
              ) : null}
              <FilterSelect
                label="Priority"
                size="default"
                value={saving.priority ?? task.priority}
                disabled={isSaving}
                options={TASK_PRIORITIES.map((id) => ({ value: id, label: TASK_PRIORITY_LABELS[id] }))}
                onChange={(priority) => save({ priority }, { priority: task.priority })}
              />
            </div>
          </>
        ) : null}
      </div>
    </header>
  );
}
