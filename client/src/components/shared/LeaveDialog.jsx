import { ConfirmDialog } from "@/components/shared/ConfirmDialog";

// Asks before typed values are lost
export function LeaveDialog({ open, onStay, onLeave }) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onStay}
      title="Leave without saving?"
      description="What you changed here will be lost."
      cancelLabel="Keep editing"
      confirmLabel="Leave"
      confirmVariant="destructive"
      onConfirm={onLeave}
    />
  );
}
