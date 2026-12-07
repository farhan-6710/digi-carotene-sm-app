import type { TeamMemberRemoveConfirmsProps } from "@/features/team-management/types/components";
import { isTeamMemberStillLinkedError } from "@/services/team/teamMemberDeleteService";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import { useDialogConfirm } from "@/shared/hooks/useDialogConfirm";

/** "Remove?" confirm; when the member is still linked, a second "End work and remove?" confirm forces it. */
export function TeamMemberRemoveConfirms({
  dialogOpen,
  memberName,
  isSaving,
  confirmOpen,
  onConfirmOpenChange,
  onDelete,
}: TeamMemberRemoveConfirmsProps) {
  const { isConfirmOpen: isForceConfirmOpen, setIsConfirmOpen: setIsForceConfirmOpen } =
    useDialogConfirm(dialogOpen);

  return (
    <>
      <ConfirmationModal
        open={confirmOpen}
        onOpenChange={onConfirmOpenChange}
        title="Remove Team Member?"
        description={`Remove "${memberName}" permanently? This action cannot be undone.`}
        confirmLabel="Remove"
        confirmVariant="destructive"
        loading={isSaving}
        onConfirm={async () => {
          if (!onDelete) return;
          try {
            await onDelete();
            onConfirmOpenChange(false);
          } catch (error) {
            if (isTeamMemberStillLinkedError(error)) {
              onConfirmOpenChange(false);
              setIsForceConfirmOpen(true);
            }
          }
        }}
      />

      <ConfirmationModal
        open={isForceConfirmOpen}
        onOpenChange={setIsForceConfirmOpen}
        title="End work and remove?"
        description={`"${memberName}" is still linked to projects, tasks, or plans. End those assignments, hand off ownership, and remove this team member?`}
        confirmLabel="End work and remove"
        cancelLabel="Cancel"
        confirmVariant="destructive"
        loading={isSaving}
        onConfirm={async () => {
          if (!onDelete) return;
          await onDelete({ force: true });
          setIsForceConfirmOpen(false);
        }}
      >
        <p className="text-sm font-medium text-destructive">
          Active projects they manage will be deactivated. Their tasks will be
          marked completed. Plans and seats will be ended or reassigned.
        </p>
      </ConfirmationModal>
    </>
  );
}
