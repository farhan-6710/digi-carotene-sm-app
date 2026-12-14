import { SubtaskDialogFields } from "@/features/tasks-management/components/SubtaskDialogFields";
import { TaskDialogFooterBar } from "@/features/tasks-management/components/TaskDialogFooter";
import type { SubtaskDialogProps } from "@/features/tasks-management/types/taskDialog";
import { encodeTaskAssignee } from "@/features/tasks-management/utils/taskAssigneeUtils";
import {
  canSaveSubtaskDialog,
  subtaskDialogTitle,
} from "@/features/tasks-management/utils/subtaskDialogUtils";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import { useDialogConfirm } from "@/shared/hooks/useDialogConfirm";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/shared/ui/dialog";

export function SubtaskDialog({
  open,
  onOpenChange,
  isEditing,
  isSaving = false,
  values,
  allowedMemberIds,
  allowedClientIds,
  currentTeamMemberId = null,
  currentClientId = null,
  onFieldChange,
  onSave,
  onDelete,
}: SubtaskDialogProps) {
  const { isConfirmOpen, setIsConfirmOpen } = useDialogConfirm(open);

  const myselfKey = currentTeamMemberId
    ? encodeTaskAssignee("team", currentTeamMemberId)
    : currentClientId
      ? encodeTaskAssignee("client", currentClientId)
      : null;
  const canAssignMyself = currentTeamMemberId
    ? allowedMemberIds.includes(currentTeamMemberId)
    : currentClientId
      ? allowedClientIds.includes(currentClientId)
      : false;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="flex max-h-[85vh] w-[calc(100vw-1.5rem)] max-w-lg! flex-col overflow-hidden sm:w-full sm:max-w-xl!">
          <DialogHeader className="shrink-0">
            <DialogTitle>
              {subtaskDialogTitle(isEditing)}
            </DialogTitle>
            <DialogDescription>
              Explain what is needed, assign project teammates, set priority, and set an ETA.
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 space-y-4 overflow-y-auto py-1 pr-1">
            <SubtaskDialogFields
              open={open}
              isEditing={isEditing}
              isSaving={isSaving}
              values={values}
              allowedMemberIds={allowedMemberIds}
              allowedClientIds={allowedClientIds}
              myselfKey={myselfKey}
              canAssignMyself={canAssignMyself}
              onFieldChange={onFieldChange}
            />
          </div>

          <TaskDialogFooterBar
            isEditing={isEditing}
            isSaving={isSaving}
            canSave={canSaveSubtaskDialog(values)}
            showDelete={Boolean(onDelete)}
            onDeleteClick={() => setIsConfirmOpen(true)}
            onSave={onSave}
          />
        </DialogContent>
      </Dialog>

      <ConfirmationModal
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title="Delete subtask?"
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
