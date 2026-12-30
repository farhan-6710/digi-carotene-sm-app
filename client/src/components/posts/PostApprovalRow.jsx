import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { PostApprovalRejectDialog } from "@/components/posts/PostApprovalRejectDialog";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { NeedsAttentionRow } from "@/components/dashboard/NeedsAttentionRow";
import { Button } from "@/components/ui/button";
import { reviewPostApproval } from "@/services/posts/postApprovalsService";
import { formatApprovalPostingTimeLabel, formatApprovalProjectLabel } from "@/utils/posts/postApprovalText";
import { refreshPosts } from "@/utils/posts/refreshPosts";
import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";
import { showToast } from "@/utils/shared/showToast";
import { toIsoDay } from "@/utils/shared/isoDay";
import { dayText } from "@/utils/shared/dayText";

// A post for a past day that waits for this person's approval, with Approve and Reject. On the Dashboard and Notifications
export function PostApprovalRow({ request }) {
  const queryClient = useQueryClient();
  const [isRejecting, setIsRejecting] = useState(false);
  const title = request.post_payload.postTitle?.trim() || "Post without a title";

  // Approve or reject the request. It stays busy until the list is loaded again without it
  const review = useMutation({
    mutationFn: (data) => reviewPostApproval(request.id, data),
    onSuccess: async (_answer, { status }) => {
      showToast("success", status === "approved" ? "Approved. The post is in the calendar." : "Request rejected.");
      await refreshPosts(queryClient);
    },
    onError: (error) => {
      showToast("error", error.message);
      // Someone else may have reviewed it first: then it leaves the list, and the number on the bell goes down
      void refreshPosts(queryClient);
    },
  });
  const isApproving = review.isPending && review.variables.status === "approved";

  return (
    <NeedsAttentionRow
      kind="approval"
      title={`Approve: ${title}`}
      detail={keepTimeTogether(
        `${formatApprovalProjectLabel(request)} · planned for ${formatApprovalPostingTimeLabel(request)}`,
      )}
      since={`${request.requested_by_name ?? "A teammate"} asked ${dayText(toIsoDay(new Date(request.created_at)))}`}
    >
      <Button
        size="sm"
        className="max-sm:flex-1"
        disabled={review.isPending}
        onClick={() => review.mutate({ status: "approved" })}
      >
        {isApproving ? <LoadingSpinner size="sm" className="text-current" /> : null}
        Approve
      </Button>
      <Button
        size="sm"
        variant="outline"
        className="max-sm:flex-1"
        disabled={review.isPending}
        onClick={() => setIsRejecting(true)}
      >
        Reject
      </Button>
      <PostApprovalRejectDialog
        open={isRejecting}
        onOpenChange={setIsRejecting}
        request={request}
        isSubmitting={review.isPending}
        onConfirm={(reason) => review.mutate({ status: "rejected", rejection_reason: reason })}
      />
    </NeedsAttentionRow>
  );
}
