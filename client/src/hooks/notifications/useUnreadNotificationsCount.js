import { useCallback } from "react";

import { NOTIFICATIONS_UPDATED_EVENT } from "@/constants/notifications/notificationTypes";
import { POST_APPROVALS_UPDATED_EVENT } from "@/constants/posts/postApprovals";
import { countUnreadNotifications } from "@/services/notifications/notificationsService";
import { countPendingApprovalsForReviewer } from "@/services/posts/postApprovalsService";
import { useFetch } from "@/hooks/shared/useFetch";
import { useWindowEvents } from "@/hooks/shared/useWindowEvents";

const RELOAD_EVENTS = [NOTIFICATIONS_UPDATED_EVENT, POST_APPROVALS_UPDATED_EVENT];

/**
 * Bell badge = pending approvals for this reviewer
 * + unread post_digest and task inbox rows (approval alerts are covered by pending count).
 * A failed count shows 0.
 */
export function useUnreadNotificationsCount({ teamMemberId, teamRole }) {
  const load = useCallback(async () => {
    if (!teamMemberId) return 0;
    const counts = await Promise.all([
      teamRole ? countPendingApprovalsForReviewer(teamMemberId, teamRole) : Promise.resolve(0),
      countUnreadNotifications(teamMemberId, "post_digest"),
      countUnreadNotifications(teamMemberId, "task"),
      countUnreadNotifications(teamMemberId, "task_digest"),
    ]);
    return counts.reduce((sum, count) => sum + count, 0);
  }, [teamMemberId, teamRole]);

  const { data: unreadCount, reload } = useFetch(load, 0);
  const reloadOnEvent = useCallback(() => void reload(), [reload]);
  useWindowEvents(RELOAD_EVENTS, reloadOnEvent);

  return { unreadCount, reload };
}
