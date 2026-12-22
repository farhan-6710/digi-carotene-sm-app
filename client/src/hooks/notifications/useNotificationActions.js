import { useCallback, useState } from "react";

import { markNotificationRead } from "@/services/notifications/notificationsService";
import { approvePostApprovalRequest, rejectPostApprovalRequest } from "@/services/posts/postApprovalReviewService";
import { showToast } from "@/utils/shared/showToast";

const errorText = (err, fallback) => (err instanceof Error ? err.message : fallback);

/** Dismiss a notification, approve or reject a post approval request. One of each at a time. */
export function useNotificationActions({ teamMemberId, reload }) {
  const [isReviewingId, setIsReviewingId] = useState(null);
  const [dismissingId, setDismissingId] = useState(null);

  const dismissNotification = useCallback(
    async (notificationId) => {
      if (dismissingId) return;
      setDismissingId(notificationId);
      try {
        await markNotificationRead(notificationId);
        showToast("success", "Notification dismissed.");
        await reload();
      } catch (err) {
        showToast("error", errorText(err, "Failed to dismiss notification."));
      } finally {
        setDismissingId(null);
      }
    },
    [dismissingId, reload],
  );

  /** Returns true when the review was saved. */
  const review = useCallback(
    async (requestId, run, success, failure) => {
      if (!teamMemberId || isReviewingId) return false;
      setIsReviewingId(requestId);
      try {
        await run(teamMemberId);
        showToast("success", success);
        await reload();
        return true;
      } catch (err) {
        showToast("error", errorText(err, failure));
        return false;
      } finally {
        setIsReviewingId(null);
      }
    },
    [isReviewingId, reload, teamMemberId],
  );

  const approveRequest = useCallback(
    async (requestId) => {
      await review(
        requestId,
        (reviewerId) => approvePostApprovalRequest(requestId, reviewerId),
        "Post approval request approved.",
        "Failed to approve request.",
      );
    },
    [review],
  );

  const rejectRequest = useCallback(
    (requestId, reason) =>
      review(
        requestId,
        (reviewerId) => rejectPostApprovalRequest(requestId, reviewerId, reason),
        "Post approval request rejected.",
        "Failed to reject request.",
      ),
    [review],
  );

  return { isReviewingId, dismissingId, dismissNotification, approveRequest, rejectRequest };
}
