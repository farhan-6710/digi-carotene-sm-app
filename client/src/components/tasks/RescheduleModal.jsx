import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { Input } from "@/components/ui/input";

export function RescheduleModal({ task, reason, onReasonChange, isSaving, onClose, onConfirm }) {
  return (
    <ConfirmationModal
      open={Boolean(task)}
      onOpenChange={(open) => (open ? undefined : onClose())}
      title="Move overdue task?"
      description={task ? `Say why "${task.title}" missed its due date.` : ""}
      confirmLabel="Move"
      loading={isSaving}
      onConfirm={onConfirm}
    >
      <Input value={reason} onChange={(event) => onReasonChange(event.target.value)} placeholder="Reason" />
    </ConfirmationModal>
  );
}
