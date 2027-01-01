import { TriangleAlert } from "lucide-react";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";

// Asks before typed values are lost
export function LeaveDialog({ open, onStay, onLeave }) {
  return (
    <ConfirmationModal
      open={open}
      onOpenChange={onStay}
      icon={TriangleAlert}
      title="Leave without saving?"
      description="What you changed here will be lost."
      cancelLabel="Keep editing"
      confirmLabel="Leave"
      confirmVariant="destructive"
      onConfirm={onLeave}
    />
  );
}
