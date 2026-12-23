import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { PostApprovalRejectDialog } from "@/components/posts/PostApprovalRejectDialog";
import { PostApprovalsTable } from "@/components/posts/PostApprovalsTable";
import { reviewPostApproval } from "@/services/posts/postApprovalsService";
import { refreshPosts } from "@/utils/posts/refreshPosts";
import { showToast } from "@/utils/shared/showToast";

// The posts that wait for this member's approval, with approve, reject and dismiss
export function PendingApprovals({ requests, isLoading, notificationIds, dismissingId, onDismiss }) {
  const queryClient = useQueryClient();
  const [rejectingRequest, setRejectingRequest] = useState(null);

  // Approve or reject a request. It stays busy until the list is loaded again without the request
  const reviewMutation = useMutation({
    mutationFn: ({ requestId, ...review }) => reviewPostApproval(requestId, review),
    onSuccess: async (_answer, { status }) => {
      showToast("success", `Post approval request ${status}.`);
      await refreshPosts(queryClient);
      if (status === "rejected") setRejectingRequest(null);
    },
    onError: (error) => {
      showToast("error", error.message);
      // Someone else may have reviewed it first: then it leaves the list
      void refreshPosts(queryClient);
    },
  });
  const reviewingId = reviewMutation.isPending ? reviewMutation.variables.requestId : null;

  // One review at a time
  const review = (values) => {
    if (!reviewMutation.isPending) reviewMutation.mutate(values);
  };

  return (
    <>
      <PostApprovalsTable
        requests={requests}
        isLoading={isLoading}
        isReviewingId={reviewingId}
        dismissingId={dismissingId}
        notificationIdByRequestId={notificationIds}
        onApprove={(requestId) => review({ requestId, status: "approved" })}
        onReject={(requestId) => setRejectingRequest(requests.find((request) => request.id === requestId))}
        onDismiss={(requestId) => onDismiss(notificationIds[requestId])}
      />

      <PostApprovalRejectDialog
        open={rejectingRequest !== null}
        onOpenChange={(open) => {
          if (!open) setRejectingRequest(null);
        }}
        request={rejectingRequest}
        isSubmitting={reviewingId !== null && reviewingId === rejectingRequest?.id}
        onConfirm={(reason) => review({ requestId: rejectingRequest.id, status: "rejected", rejection_reason: reason })}
      />
    </>
  );
}
