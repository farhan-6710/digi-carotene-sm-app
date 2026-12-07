import { useCallback } from "react";

import { NOTIFICATIONS_UPDATED_EVENT } from "@/features/notifications/constants/notificationTypes";
import { useNotificationActions } from "@/features/notifications/hooks/useNotificationActions";
import type { NotificationsInbox, UseNotificationsInboxOptions } from "@/features/notifications/types/types";
import { mapNotificationsByRelatedId, sortNewestFirst } from "@/features/notifications/utils/notificationInboxUtils";
import { POST_APPROVALS_UPDATED_EVENT } from "@/features/post-approvals/constants/postApprovals";
import { fetchUnreadNotifications } from "@/services/notifications/notificationsService";
import { fetchPendingApprovalsForReviewer } from "@/services/posts/postApprovalsService";
import { useFetch } from "@/shared/hooks/useFetch";
import { useWindowEvents } from "@/shared/hooks/useWindowEvents";

const EMPTY_INBOX: NotificationsInbox = {
  digestNotifications: [],
  taskNotifications: [],
  approvalRequests: [],
  notificationIdByRequestId: {},
};
const RELOAD_EVENTS = [NOTIFICATIONS_UPDATED_EVENT, POST_APPROVALS_UPDATED_EVENT];

export function useNotificationsInbox({ teamMemberId, teamRole }: UseNotificationsInboxOptions) {
  const load = useCallback(async (): Promise<NotificationsInbox> => {
    if (!teamMemberId) return EMPTY_INBOX;
    // Pending approvals come from the workflow table (includes pre-notification rows).
    // Unread approval notifications only drive the dismiss (X) mapping.
    const [approvalRequests, approvalNotifs, digests, tasks, taskDigests] = await Promise.all([
      teamRole ? fetchPendingApprovalsForReviewer(teamMemberId, teamRole) : Promise.resolve([]),
      fetchUnreadNotifications(teamMemberId, "approval"),
      fetchUnreadNotifications(teamMemberId, "post_digest"),
      fetchUnreadNotifications(teamMemberId, "task"),
      fetchUnreadNotifications(teamMemberId, "task_digest"),
    ]);
    return {
      approvalRequests,
      digestNotifications: digests,
      taskNotifications: sortNewestFirst([...tasks, ...taskDigests]),
      notificationIdByRequestId: mapNotificationsByRelatedId(approvalNotifs),
    };
  }, [teamMemberId, teamRole]);

  const { data, isLoading, error, reload } = useFetch(load, EMPTY_INBOX);
  const reloadOnEvent = useCallback(() => void reload(), [reload]);
  useWindowEvents(RELOAD_EVENTS, reloadOnEvent);

  const actions = useNotificationActions({ teamMemberId, reload });
  const { dismissNotification } = actions;
  const dismissApprovalByRequestId = useCallback(
    async (requestId: string) => {
      const notificationId = data.notificationIdByRequestId[requestId];
      if (notificationId) await dismissNotification(notificationId);
    },
    [data.notificationIdByRequestId, dismissNotification],
  );

  return { ...data, isLoading, error, reload, ...actions, dismissApprovalByRequestId };
}
