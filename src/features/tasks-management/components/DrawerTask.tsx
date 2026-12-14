import { Pencil } from "lucide-react";

import { DrawerHeader } from "@/features/tasks-management/components/DrawerHeader";
import { DrawerTabs } from "@/features/tasks-management/components/DrawerTabs";
import { SubtasksSection } from "@/features/tasks-management/components/SubtasksSection";
import { TaskActions } from "@/features/tasks-management/components/TaskActions";
import { TaskDetailSummary } from "@/features/tasks-management/components/TaskDetailSummary";
import { TaskDialog } from "@/features/tasks-management/components/TaskDialog";
import { buildSubtaskDetailPath, buildTaskDetailPath } from "@/features/tasks-management/constants/routes";
import { useTaskDetail } from "@/features/tasks-management/hooks/useTaskDetail";
import type { DrawerTaskProps } from "@/features/tasks-management/types/taskDrawer";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { LoadingSpinner } from "@/shared/components/LoadingSpinner";
import { Button } from "@/shared/ui/button";

export function DrawerTask({ taskId, onChanged }: DrawerTaskProps) {
  const detail = useTaskDetail(taskId, onChanged);
  const { task, canEdit, error } = detail;

  if (!task) {
    return detail.isLoading ? <LoadingSpinner /> : <p className="text-muted-foreground">{error ?? "Task not found."}</p>;
  }

  return (
    <div className="space-y-4">
      <DrawerHeader task={task} taskKey={task.key} pagePath={buildTaskDetailPath(task.id)} />
      <div className="flex flex-wrap gap-2">
        <TaskActions task={task} projectManagerId={task.projects?.manager_id ?? null} onDone={detail.reload} />
        {canEdit ? (
          <Button type="button" variant="outline" onClick={() => detail.openEditDialog(task)}>
            <Pencil className="mr-2 size-4" />
            Edit
          </Button>
        ) : null}
      </div>
      {error ? <ErrorBanner message={error} /> : null}
      <TaskDetailSummary task={task} showBlockedReason />
      <SubtasksSection parentTask={task} buildDetailPath={(id) => buildSubtaskDetailPath(task.id, id)} />
      <DrawerTabs detail={detail} task={task} />
      {canEdit ? <TaskDialog {...detail.dialog} /> : null}
    </div>
  );
}
