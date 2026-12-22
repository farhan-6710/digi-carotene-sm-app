import { useState } from "react";

import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { Input } from "@/components/ui/input";
import { showToast } from "@/utils/shared/showToast";

// Asks why an overdue task gets a new due date. Show it only while there is a task to move
export function RescheduleDialog({ task, isSaving, onClose, onConfirm }) {
  const [reason, setReason] = useState("");

  function confirm() {
    if (reason.trim()) onConfirm(reason);
    else showToast("error", "Enter a reason.");
  }

  return (
    <ConfirmationModal
      open
      onOpenChange={onClose}
      title="Move overdue task?"
      description={`Say why "${task.title}" missed its due date.`}
      confirmLabel="Move"
      loading={isSaving}
      onConfirm={confirm}
    >
      <Input value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Reason" />
    </ConfirmationModal>
  );
}
