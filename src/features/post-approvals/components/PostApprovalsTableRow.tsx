import { format } from "date-fns";
import { Loader2, X } from "lucide-react";

import { postApprovalsDirectoryConfig } from "@/features/post-approvals/constants/postApprovals";
import type { PostApprovalsTableRowProps } from "@/features/post-approvals/types/components";
import {
  formatApprovalPostLabel,
  formatApprovalPostingTimeLabel,
  formatApprovalProjectLabel,
} from "@/features/post-approvals/utils/postApprovalDisplayUtils";
import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/lib/utils";

export function PostApprovalsTableRow({
  request,
  isReviewing,
  isDismissing,
  showDismiss,
  onApprove,
  onReject,
  onDismiss,
}: PostApprovalsTableRowProps) {
  return (
    <div
      className={cn(
        "grid items-center gap-4 px-4 py-3 sm:px-5",
        postApprovalsDirectoryConfig.gridClass,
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
              <Loader2 className="size-4 animate-spin" />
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
            <Loader2 className="size-4 animate-spin" />
          ) : (
            "Approve"
          )}
        </Button>
      </div>
    </div>
  );
}
