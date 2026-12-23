import { format } from "date-fns";
import { X } from "lucide-react";

import { POST_APPROVALS_TABLE } from "@/constants/posts/postApprovalsTable";
import {
  formatApprovalPostLabel,
  formatApprovalPostingTimeLabel,
  formatApprovalProjectLabel,
} from "@/utils/posts/postApprovalDisplayUtils";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// One post that waits, with the buttons to approve, reject or dismiss it
export function PostApprovalsTableRow({
  request,
  isReviewing,
  isDismissing,
  showDismiss,
  onApprove,
  onReject,
  onDismiss,
}) {
  return (
    <div
      className={cn(
        "grid items-center gap-4 px-4 py-3 sm:px-5",
        POST_APPROVALS_TABLE.gridClass,
      )}
    >
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-foreground">
          {formatApprovalPostLabel(request)}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {request.requested_by_name ?? "Unknown requester"}
        </p>
      </div>
      <p className="min-w-0 truncate text-sm text-foreground">
        {formatApprovalProjectLabel(request)}
      </p>
      <p className="text-sm text-foreground">
        {formatApprovalPostingTimeLabel(request)}
      </p>
      <p className="text-sm text-muted-foreground">
        {format(new Date(request.created_at), "MMM d, yyyy")}
      </p>
      <div className="flex items-center justify-end gap-2">
        {showDismiss && onDismiss ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={isReviewing || isDismissing}
            aria-label="Dismiss notification"
            onClick={() => onDismiss(request.id)}
          >
            {isDismissing ? (
              <LoadingSpinner size="sm" className="text-current" />
            ) : (
              <X className="size-4" />
            )}
          </Button>
        ) : null}
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isReviewing || isDismissing}
          onClick={() => onReject(request.id)}
        >
          Reject
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={isReviewing || isDismissing}
          onClick={() => onApprove(request.id)}
        >
          {isReviewing ? (
            <LoadingSpinner size="sm" className="text-current" />
          ) : (
            "Approve"
          )}
        </Button>
      </div>
    </div>
  );
}
