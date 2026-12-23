import { useState } from "react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import {
  formatApprovalPostLabel,
  formatApprovalPostingTimeLabel,
} from "@/utils/posts/postApprovalDisplayUtils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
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
    <Dialog open={open} onOpenChange={(isOpen) => !isSubmitting && handleOpenChange(isOpen)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Reject approval request</DialogTitle>
          <DialogDescription>
            {request
              ? `${formatApprovalPostLabel(request)} · ${formatApprovalPostingTimeLabel(request)}`
              : "This post will not be added to the calendar."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Label htmlFor="rejection-reason">Reason (optional)</Label>
          <textarea
            id="rejection-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder="Share why this backdated post was rejected."
            disabled={isSubmitting}
            rows={4}
            className={cn(
              "flex min-h-24 w-full rounded-xl border border-border bg-background px-3 py-2",
              "text-sm text-foreground placeholder:text-muted-foreground",
              "outline-none transition focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/10",
              "disabled:cursor-not-allowed disabled:opacity-50",
            )}
          />
        </div>

        <DialogFooter>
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
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
