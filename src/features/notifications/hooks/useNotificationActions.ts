import { useCallback, useState } from "react";

import type { UseNotificationActionsOptions } from "@/features/notifications/types/types";
import { markNotificationRead } from "@/services/notifications/notificationsService";
import { approvePostApprovalRequest, rejectPostApprovalRequest } from "@/services/posts/postApprovalReviewService";
import { showToast } from "@/shared/utils/showToast";

const errorText = (err: unknown, fallback: string) => (err instanceof Error ? err.message : fallback);

/** Dismiss a notification, approve or reject a post approval request. One of each at a time. */
export function useNotificationActions({ teamMemberId, reload }: UseNotificationActionsOptions) {
  const [isReviewingId, setIsReviewingId] = useState<string | null>(null);
  const [dismissingId, setDismissingId] = useState<string | null>(null);

  const dismissNotification = useCallback(
    async (notificationId: string) => {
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
    async (requestId: string, run: (reviewerId: string) => Promise<unknown>, success: string, failure: string) => {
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
    async (requestId: string) => {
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
    (requestId: string, reason: string) =>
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
