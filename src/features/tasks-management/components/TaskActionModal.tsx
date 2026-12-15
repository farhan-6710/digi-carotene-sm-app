import { CompletionOverrideModal } from "@/features/tasks-management/components/CompletionOverrideModal";
import type { TaskActionModalProps } from "@/features/tasks-management/types/transitions";
import { ComboBox } from "@/shared/components/ComboBox";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import { Input } from "@/shared/ui/input";

export function TaskActionModal({
  action, note, onNoteChange, reviewerId, onReviewerChange, reviewers, isSaving, onClose, onConfirm, blocked, onOverride, onBlockedClose,
}: TaskActionModalProps) {
  return (
    <>
    <ConfirmationModal
      open={Boolean(action)}
      onOpenChange={(open) => (open ? undefined : onClose())}
      title={action ? `${action.label}?` : ""}
      description={
        action?.input === "reviewer"
          ? "Pick who reviews this task."
          : action?.input === "note"
            ? "Say why, so everyone on the task knows."
            : "This task has a reviewer. Complete it without their approval?"
      }
      confirmLabel={action?.label}
      confirmVariant={action?.id === "cancel" ? "destructive" : "default"}
      loading={isSaving}
      onConfirm={onConfirm}
    >
      {action?.input === "reviewer" ? (
        <ComboBox
          value={reviewerId}
          onChange={(next) => onReviewerChange(next ?? "")}
          options={reviewers.map((member) => ({ value: member.id, label: member.member_name }))}
          placeholder="Select reviewer"
          listTitle="Select reviewer"
          mode="value"
        />
      ) : null}
      {action?.input === "note" ? (
        <Input value={note} onChange={(event) => onNoteChange(event.target.value)} placeholder="Reason" />
      ) : null}
    </ConfirmationModal>
    <CompletionOverrideModal blocked={blocked} isSaving={isSaving} onOverride={onOverride} onBlockedClose={onBlockedClose} />
    </>
  );
}
