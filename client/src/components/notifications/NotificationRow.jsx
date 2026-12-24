import { useMutation, useQueryClient } from "@tanstack/react-query";
import { X } from "lucide-react";
import { Link } from "react-router";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { cn } from "@/lib/utils";
import { markNotificationRead } from "@/services/notifications/notificationsService";
import { getNotificationPath, getSentText } from "@/utils/notifications/notificationUtils";
import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";
import { showToast } from "@/utils/shared/showToast";

// One notification. A click opens what it is about and marks it as read. The cross only marks it as read
export function NotificationRow({ notification }) {
  const queryClient = useQueryClient();
  const isUnread = notification.status === "unread";

  // Mark it as read. It stays busy until the list and the bell are loaded again
  const markRead = useMutation({
    mutationFn: () => markNotificationRead(notification.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.NOTIFICATIONS }),
    onError: (error) => showToast("error", error.message),
  });

  return (
    <li className={cn("relative flex items-start gap-3 px-4 py-3.5 hover:bg-muted/60 sm:px-5", isUnread && "bg-secondary/45")}>
      <span aria-hidden="true" className={cn("mt-1.5 size-2.5 shrink-0 rounded-full", isUnread && "bg-primary")} />
      <div className="min-w-0 flex-1 wrap-anywhere">
        <Link
          to={getNotificationPath(notification)}
          onClick={() => isUnread && markRead.mutate()}
          className={cn("after:absolute after:inset-0", isUnread ? "font-semibold" : "text-muted-foreground")}
        >
          {isUnread ? <span className="sr-only">Unread: </span> : null}
          {notification.title}
        </Link>
        <p className={cn("mt-0.5", !isUnread && "text-muted-foreground")}>{keepTimeTogether(notification.message)}</p>
        <p className="mt-1 text-xs text-muted-foreground">{getSentText(notification.created_at)}</p>
      </div>
      {isUnread ? (
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          className="z-10"
          disabled={markRead.isPending}
          aria-label={`Dismiss: ${notification.title}`}
          title="Dismiss"
          onClick={() => markRead.mutate()}
        >
          {markRead.isPending ? <LoadingSpinner size="sm" className="text-current" /> : <X />}
        </Button>
      ) : null}
    </li>
  );
}
