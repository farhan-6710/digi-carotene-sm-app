import { Pencil } from "lucide-react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { DrawerTabs } from "@/features/tasks-management/components/DrawerTabs";
import { TaskDependencies } from "@/features/tasks-management/components/TaskDependencies";
import { TaskAttachments } from "@/features/tasks-management/components/TaskAttachments";
import { TaskChecklist } from "@/features/tasks-management/components/TaskChecklist";
import { SubtasksSection } from "@/features/tasks-management/components/SubtasksSection";
import { TaskActions } from "@/features/tasks-management/components/TaskActions";
import { TaskDetailSummary } from "@/features/tasks-management/components/TaskDetailSummary";
import { TaskDialog } from "@/features/tasks-management/components/TaskDialog";
import { TaskHeader } from "@/features/tasks-management/components/TaskHeader";
import { buildSubtaskDetailPath } from "@/features/tasks-management/constants/routes";
import { useTaskFieldSave } from "@/features/tasks-management/hooks/useTaskFieldSave";
import { useTaskMenuActions } from "@/features/tasks-management/hooks/useTaskMenuActions";
import type { TaskViewBodyProps } from "@/features/tasks-management/types/taskDrawer";
import { canEditTaskChecklist } from "@/features/tasks-management/utils/taskAccessUtils";
import { isTaskOverdue } from "@/features/tasks-management/utils/rescheduleUtils";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

export function TaskViewBody({ detail, task, taskKey, pagePath, onChanged, onDeleted }: TaskViewBodyProps) {
  const { canEdit, error, teamMemberId } = detail;
  const { teamRole } = useAuth();
  const save = useTaskFieldSave({ id: task.id, version: task.version, isSubtask: false, reload: detail.reload });
  const menu = useTaskMenuActions({ task, onChanged, onDeleted });

  return (
    <div className="space-y-4">
      <TaskHeader
        taskKey={taskKey} title={task.title} priority={task.priority} pagePath={pagePath}
        isOverdue={isTaskOverdue(task, new Date())} canEdit={canEdit} onSave={save}
        onDelete={canEdit ? menu.remove : undefined} onDuplicate={menu.duplicate}
      />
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
      <div className={cn("grid items-start gap-4", !pagePath && "lg:grid-cols-2")}>
        <div className="min-w-0 space-y-4">
          <TaskDetailSummary task={task} showBlockedReason />
          <TaskChecklist task={task} canEdit={canEditTaskChecklist({ task, teamRole, teamMemberId })} />
          <TaskDependencies task={task} canEdit={canEditTaskChecklist({ task, teamRole, teamMemberId })} />
          <TaskAttachments task={task} />
          <SubtasksSection parentTask={task} buildDetailPath={(id) => buildSubtaskDetailPath(task.id, id)} />
        </div>
        <DrawerTabs detail={detail} task={task} />
      </div>
      {canEdit ? <TaskDialog {...detail.dialog} /> : null}
    </div>
  );
}
