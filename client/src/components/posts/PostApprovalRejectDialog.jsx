import { useState } from "react";
import { CircleX } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import {
  formatApprovalPostLabel,
  formatApprovalPostingTimeLabel,
} from "@/utils/posts/postApprovalText";
import { Modal } from "@/components/shared/Modal";
import { Button } from "@/components/ui/button";
import { FIELD_LABEL_CLASS, formFieldClassName } from "@/constants/shared/formStyles";
import { cn } from "@/lib/utils";

// Asks why a post that waits for approval is rejected
export function PostApprovalRejectDialog({
  open,
  onOpenChange,
  request,
  isSubmitting,
  onConfirm,
}) {
  const [reason, setReason] = useState("");

  const handleOpenChange = (nextOpen) => {
    if (!nextOpen) {
      setReason("");
    }

    onOpenChange(nextOpen);
  };

  return (
    <Modal
      open={open}
      onOpenChange={(isOpen) => !isSubmitting && handleOpenChange(isOpen)}
      icon={CircleX}
      type="destructive"
      title="Reject approval request"
      description={
        request
          ? `${formatApprovalPostLabel(request)} · ${formatApprovalPostingTimeLabel(request)}`
          : "This post will not be added to the calendar."
      }
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={isSubmitting}
            onClick={() => onConfirm(reason)}
          >
            {isSubmitting ? <LoadingSpinner size="sm" className="text-current" /> : null}
            Reject request
          </Button>
        </>
      }
    >
      <div className="space-y-2">
        <label htmlFor="rejection-reason" className={FIELD_LABEL_CLASS}>
          Reason (optional)
        </label>
        <textarea
          id="rejection-reason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="Share why this backdated post was rejected."
          disabled={isSubmitting}
          rows={4}
          className={cn(formFieldClassName, "mt-0")}
        />
      </div>
    </Modal>
  );
}
