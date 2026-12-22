import { Link } from "react-router";
import { Bell } from "lucide-react";

import { NOTIFICATIONS_PATH } from "@/constants/routes/notificationsRoutes";
import { useUnreadNotificationsCount } from "@/hooks/notifications/useUnreadNotificationsCount";
import { useAuth } from "@/hooks/auth/useAuth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function TeamNotificationsHeaderButton() {
  const { teamMemberId, teamRole } = useAuth();
  const { unreadCount } = useUnreadNotificationsCount({
    teamMemberId,
    teamRole,
  });
  const showBadge = unreadCount > 0;

  return (
    <Button
      asChild
      type="button"
      variant="secondary"
      className="relative size-9 rounded-xl border border-border p-0"
      aria-label={
        showBadge
          ? `Open notifications, ${unreadCount} unread`
          : "Open notifications"
      }
    >
      <Link to={NOTIFICATIONS_PATH}>
        <Bell className="size-4" aria-hidden="true" />
        {showBadge ? (
          <span
            className={cn(
              "absolute -right-1 -top-2 flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full leading-none",
              "bg-primary px-1 text-[10px] font-semibold text-primary-foreground",
            )}
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </Link>
    </Button>
  );
}
