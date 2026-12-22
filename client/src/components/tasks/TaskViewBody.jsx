import { useAuth } from "@/hooks/auth/useAuth";
import { DrawerTabs } from "@/components/tasks/DrawerTabs";
import { TaskDependencies } from "@/components/tasks/TaskDependencies";
import { TaskAttachments } from "@/components/tasks/TaskAttachments";
import { TaskChecklist } from "@/components/tasks/TaskChecklist";
import { SubtasksSection } from "@/components/tasks/SubtasksSection";
import { TaskActions } from "@/components/tasks/TaskActions";
import { TaskDetailSummary } from "@/components/tasks/TaskDetailSummary";
import { TaskDialog } from "@/components/tasks/TaskDialog";
import { TaskHeader } from "@/components/tasks/TaskHeader";
import { buildSubtaskDetailPath } from "@/constants/routes/tasksRoutes";
import { useTaskFieldSave } from "@/hooks/tasks/useTaskFieldSave";
import { useTaskMenuActions } from "@/hooks/tasks/useTaskMenuActions";
import { canEditTaskChecklist } from "@/utils/tasks/taskAccessUtils";
import { isTaskOverdue } from "@/utils/tasks/rescheduleUtils";
import { ErrorBanner } from "@/components/shared/ErrorBanner";

/** Drawer: one column with Details / Comments / Activity tabs. Full page: details left, discussion right. */
export function TaskViewBody({ detail, task, taskKey, pagePath, onChanged, onDeleted }) {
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
