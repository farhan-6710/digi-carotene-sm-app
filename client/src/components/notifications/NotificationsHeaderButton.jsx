import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { POST_APPROVALS_UPDATED_EVENT } from "@/constants/posts/postApprovals";
import { NOTIFICATIONS_PATH } from "@/constants/routes/notificationsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useWindowEvents } from "@/hooks/shared/useWindowEvents";
import { fetchNotificationsCount } from "@/services/notifications/notificationsService";
import { countPendingApprovalsForReviewer } from "@/services/posts/postApprovalsService";

const APPROVAL_EVENTS = [POST_APPROVALS_UPDATED_EVENT];

// The bell in the header. Its number is the pending approvals plus the unread post and task notifications
export function NotificationsHeaderButton() {
  const { teamMemberId, teamRole } = useAuth();
  const queryClient = useQueryClient();

  // Fetch both numbers. When one fails there is no number, so the bell never shows a wrong one
  const { data: count = 0 } = useQuery({
    queryKey: QUERY_KEYS.NOTIFICATIONS_COUNT(teamMemberId, teamRole),
    queryFn: async () => {
      const [approvals, notifications] = await Promise.all([
        teamMemberId && teamRole ? countPendingApprovalsForReviewer(teamMemberId, teamRole) : 0,
        fetchNotificationsCount(),
      ]);
      return approvals + notifications;
    },
  });

  // A post was sent for approval or reviewed: refresh this number and the Notifications page.
  // The bell is on every team page, so only the bell listens
  const refresh = useCallback(
    () => void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.NOTIFICATIONS }),
    [queryClient],
  );
  useWindowEvents(APPROVAL_EVENTS, refresh);

  return (
    <Button
      asChild
      type="button"
      variant="secondary"
      className="relative size-9 rounded-xl border border-border p-0"
      aria-label={count > 0 ? `Open notifications, ${count} unread` : "Open notifications"}
    >
      <Link to={NOTIFICATIONS_PATH}>
        <Bell className="size-4" aria-hidden="true" />
        {count > 0 ? (
          <span className="absolute -right-1 -top-2 flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-none font-semibold text-primary-foreground">
            {count > 9 ? "9+" : count}
          </span>
        ) : null}
      </Link>
    </Button>
  );
}
