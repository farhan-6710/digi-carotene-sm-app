import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { PostApprovalRejectDialog } from "@/components/posts/PostApprovalRejectDialog";
import { PostApprovalsTable } from "@/components/posts/PostApprovalsTable";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { approvePostApprovalRequest, rejectPostApprovalRequest } from "@/services/posts/postApprovalReviewService";
import { showToast } from "@/utils/shared/showToast";

// The posts that wait for this member's approval, with approve, reject and dismiss
export function PendingApprovals({ requests, isLoading, notificationIds, dismissingId, onDismiss }) {
  const { teamMemberId } = useAuth();
  const queryClient = useQueryClient();
  const [rejectingRequest, setRejectingRequest] = useState(null);

  // Approve or reject a request. It stays busy until the list is loaded again without the request
  const reviewMutation = useMutation({
    mutationFn: ({ requestId, isApproved, reason }) =>
      isApproved
        ? approvePostApprovalRequest(requestId, teamMemberId)
        : rejectPostApprovalRequest(requestId, teamMemberId, reason),
    onSuccess: async (_request, { isApproved }) => {
      showToast("success", `Post approval request ${isApproved ? "approved" : "rejected"}.`);
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.NOTIFICATIONS });
      if (!isApproved) setRejectingRequest(null);
    },
    onError: (error) => showToast("error", error.message),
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
        onApprove={(requestId) => review({ requestId, isApproved: true })}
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
        onConfirm={(reason) => review({ requestId: rejectingRequest.id, isApproved: false, reason })}
      />
    </>
  );
}
