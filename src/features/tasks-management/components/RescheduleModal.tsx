import type { RescheduleModalProps } from "@/features/tasks-management/types/myTasks";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import { Input } from "@/shared/ui/input";

export function RescheduleModal({ task, reason, onReasonChange, isSaving, onClose, onConfirm }: RescheduleModalProps) {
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
