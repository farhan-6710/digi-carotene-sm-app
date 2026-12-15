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

/** Drawer: one column with Details / Comments / Activity tabs. Full page: details left, discussion right. */
export function TaskViewBody({ detail, task, taskKey, pagePath, onChanged, onDeleted }: TaskViewBodyProps) {
  const { canEdit, error, teamMemberId } = detail;
  const { teamRole } = useAuth();
  const save = useTaskFieldSave({ id: task.id, version: task.version, isSubtask: false, reload: detail.reload });
  const menu = useTaskMenuActions({ task, onChanged, onDeleted });
  const canEditParts = canEditTaskChecklist({ task, teamRole, teamMemberId });
  const isDrawer = Boolean(pagePath);

  const details = (
    <div className="min-w-0 space-y-4">
      <TaskDetailSummary task={task} showBlockedReason />
      <TaskChecklist task={task} canEdit={canEditParts} />
      <TaskDependencies task={task} canEdit={canEditParts} />
      <TaskAttachments task={task} />
      <SubtasksSection parentTask={task} buildDetailPath={(id) => buildSubtaskDetailPath(task.id, id)} />
    </div>
  );

  return (
    <div className="space-y-5">
      <TaskHeader
        taskKey={taskKey} title={task.title} status={task.status} priority={task.priority} pagePath={pagePath}
        isOverdue={isTaskOverdue(task, new Date())} canEdit={canEdit} onSave={save}
        onEdit={canEdit ? () => detail.openEditDialog(task) : undefined}
        onDelete={canEdit ? menu.remove : undefined} onDuplicate={menu.duplicate}
        actions={<TaskActions task={task} projectManagerId={task.projects?.manager_id ?? null} onDone={detail.reload} />}
      />
      {error ? <ErrorBanner message={error} /> : null}
      {isDrawer ? (
        <DrawerTabs detail={detail} task={task} details={details} />
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          {details}
          <div className="lg:sticky lg:top-6">
            <DrawerTabs detail={detail} task={task} />
          </div>
        </div>
      )}
      {canEdit ? <TaskDialog {...detail.dialog} /> : null}
    </div>
  );
}
