import { useState } from "react";

import { TaskDialogFields } from "@/components/tasks/TaskDialogFields";
import { TaskDialogFooterBar } from "@/components/tasks/TaskDialogFooter";
import { TaskOverdueConfirm } from "@/components/tasks/TaskOverdueConfirm";
import { useTaskDialogProjects } from "@/hooks/tasks/useTaskDialogProjects";
import { isFormDuePast } from "@/utils/tasks/taskFormUtils";
import { encodeTaskAssignee } from "@/utils/tasks/taskAssigneeUtils";
import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { useDialogConfirm } from "@/hooks/shared/useDialogConfirm";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function TaskDialog({
  open,
  onOpenChange,
  isEditing,
  isSaving = false,
  values,
  currentTeamMemberId = null,
  onFieldChange,
  onSave,
  onDelete,
}) {
  const { isConfirmOpen, setIsConfirmOpen } = useDialogConfirm(open);
  const [isOverdueOpen, setIsOverdueOpen] = useState(false);
  const { projectMemberIds, projectClientId } = useTaskDialogProjects(
    values.projectKey,
    open,
  );

  const myselfKey = currentTeamMemberId
    ? encodeTaskAssignee("team", currentTeamMemberId)
    : null;
  const canAssignMyself =
    Boolean(myselfKey) &&
    Boolean(projectMemberIds?.includes(currentTeamMemberId ?? ""));
  /** A new task with a past ETA asks first; it is still allowed. */
  const save = () => {
    if (!isEditing && isFormDuePast(values, new Date())) {
      setIsOverdueOpen(true);
      return;
    }
    onSave();
  };
  const canSave =
    values.projectKey.length > 0 &&
    values.title.trim().length > 0 &&
    values.assigneeKeys.length > 0 &&
    Boolean(
      values.eta?.time.trim() &&
        values.eta.day &&
        values.eta.month &&
        values.eta.year,
    );

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="flex max-h-[85vh] w-[calc(100vw-1.5rem)] max-w-lg! flex-col overflow-hidden sm:w-full sm:max-w-xl!">
          <DialogHeader className="shrink-0">
            <DialogTitle>{isEditing ? "Edit Task" : "Add Task"}</DialogTitle>
            <DialogDescription>
              Tie the task to a project, assign one or more people, set
              priority, and set an ETA deadline.
            </DialogDescription>
          </DialogHeader>

          <TaskDialogFields
            open={open}
            isEditing={isEditing}
            isSaving={isSaving}
            values={values}
            projectMemberIds={projectMemberIds}
            projectClientId={projectClientId}
            myselfKey={myselfKey}
            canAssignMyself={canAssignMyself}
            onFieldChange={onFieldChange}
          />

          <TaskDialogFooterBar
            isEditing={isEditing}
            isSaving={isSaving}
            canSave={canSave}
            showDelete={Boolean(onDelete)}
            onDeleteClick={() => setIsConfirmOpen(true)}
            onSave={save}
          />
        </DialogContent>
      </Dialog>

      <TaskOverdueConfirm open={isOverdueOpen} onOpenChange={setIsOverdueOpen} onConfirm={onSave} />

      <ConfirmationModal
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title="Delete task?"
        description="This cannot be undone."
        confirmLabel="Delete"
        confirmVariant="destructive"
        loading={isSaving}
        onConfirm={async () => {
          await onDelete?.();
          setIsConfirmOpen(false);
        }}
      />
    </>
  );
}
