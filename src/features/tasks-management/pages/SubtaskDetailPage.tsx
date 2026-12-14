import { Pencil } from "lucide-react";
import { useLocation, useNavigate, useParams } from "react-router";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { SubtaskDetailSummary } from "@/features/tasks-management/components/SubtaskDetailSummary";
import { SubtaskDialog } from "@/features/tasks-management/components/SubtaskDialog";
import { TaskActions } from "@/features/tasks-management/components/TaskActions";
import { buildTaskDetailPath } from "@/features/tasks-management/constants/routes";
import { useSubtaskDetailQuery } from "@/features/tasks-management/hooks/useSubtaskDetailQuery";
import { useSubtaskDialog } from "@/features/tasks-management/hooks/useSubtaskDialog";
import { useTaskSubtaskAssigneeScope } from "@/features/tasks-management/hooks/useTaskSubtaskAssigneeScope";
import { canFullyEditSubtaskAccess } from "@/features/tasks-management/utils/subtaskAccessUtils";
import { DetailPageLoading } from "@/shared/components/DetailPageLoading";
import { ErrorBanner } from "@/shared/components/ErrorBanner";
import { PageContent } from "@/shared/components/PageContent";
import { PageHeader } from "@/shared/components/PageHeader";
import { navigateBackOrFallback } from "@/shared/utils/navigateBackOrFallback";
import { Button } from "@/shared/ui/button";
import { BackLinkButton } from "@/shared/components/BackLinkButton";

export function SubtaskDetailPage() {
  const { taskId = "", subtaskId = "" } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { teamRole, teamMemberId, clientId } = useAuth();
  const { parentTask, subtask, isLoading, error, setError, reload } =
    useSubtaskDetailQuery(taskId, subtaskId);

  const parentPath = buildTaskDetailPath(taskId);

  const { openEditDialog, dialog } = useSubtaskDialog({
    parentTaskId: taskId,
    reload,
    setError,
  });

  const { allowedMemberIds, allowedClientIds } =
    useTaskSubtaskAssigneeScope(parentTask);

  const canEdit =
    subtask && parentTask
      ? canFullyEditSubtaskAccess({
          subtask,
          parentTask,
          teamRole,
          teamMemberId,
          clientId,
        })
      : false;

  const backButton = (
    <BackLinkButton to={parentPath} label="Back to task" />
  );

  if (isLoading && !subtask) {
    return <DetailPageLoading backButton={backButton} />;
  }

  if (!subtask || !parentTask) {
    return (
      <section className="space-y-4">
        <PageHeader
          heading="Subtask"
          description="Subtask details."
          backButton={backButton}
        />
        <ErrorBanner message={error ?? "Subtask not found."} />
      </section>
    );
  }

  return (
    <PageContent>
      <PageHeader
        heading={subtask.title}
        description="Review this subtask and its requirements."
        backButton={backButton}
        actions={
          <div className="flex flex-wrap gap-2">
            <TaskActions task={subtask} projectManagerId={parentTask.projects?.manager_id ?? null} onDone={reload} />
            {canEdit ? (
              <Button type="button" variant="outline" className="rounded-full" onClick={() => openEditDialog(subtask)}>
                <Pencil className="mr-2 size-4" />
                Edit
              </Button>
            ) : null}
          </div>
        }
      />
      {error ? <ErrorBanner message={error} /> : null}
      <div className="mx-auto w-full max-w-2xl">
        <SubtaskDetailSummary
          subtask={subtask}
          parentTaskTitle={parentTask.title}
        />
      </div>
      {canEdit ? (
        <SubtaskDialog
          {...dialog}
          allowedMemberIds={allowedMemberIds}
          allowedClientIds={allowedClientIds}
          onDelete={
            dialog.onDelete
              ? async () => {
                  await dialog.onDelete?.();
                  navigateBackOrFallback(navigate, location, parentPath);
                }
              : undefined
          }
        />
      ) : null}
    </PageContent>
  );
}
