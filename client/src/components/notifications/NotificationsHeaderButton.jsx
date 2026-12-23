import { useQuery } from "@tanstack/react-query";
import { Bell } from "lucide-react";
import { Link } from "react-router";

import { ButtonTooltip } from "@/components/shared/ButtonTooltip";
import { Button } from "@/components/ui/button";
import { NOTIFICATIONS_PATH } from "@/constants/routes/notificationsRoutes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchNotificationsCount } from "@/services/notifications/notificationsService";
import { fetchPostApprovalsCount } from "@/services/posts/postApprovalsService";

// The bell in the header. Its number is the pending approvals plus the unread notifications
export function NotificationsHeaderButton() {
  // Fetch both numbers, and again when the person comes back: someone else may have reviewed a request.
  // When one fails there is no number, so the bell never shows a wrong one
  const { data: count = 0 } = useQuery({
    queryKey: QUERY_KEYS.NOTIFICATIONS_COUNT,
    queryFn: async () => {
      const [approvals, notifications] = await Promise.all([fetchPostApprovalsCount(), fetchNotificationsCount()]);
      return approvals + notifications;
    },
    refetchOnWindowFocus: true,
  });

  return (
    <ButtonTooltip label="Notifications">
      <Button
        asChild
        type="button"
        variant="outline"
        size="icon"
        aria-label={count > 0 ? `Open notifications, ${count} unread` : "Open notifications"}
      >
        <Link to={NOTIFICATIONS_PATH}>
          <Bell className="size-4" aria-hidden="true" />
          {count > 0 ? (
            <span className="absolute -right-1 -top-2 flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full raised-icon [--face:var(--primary)] px-1 text-xs leading-none font-semibold text-primary-foreground">
              {count > 9 ? "9+" : count}
            </span>
          ) : null}
        </Link>
      </Button>
    </ButtonTooltip>
  );
}
