import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check } from "lucide-react";
import { Link } from "react-router";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { NOTIFICATION_TYPES } from "@/constants/notifications/notificationTypes";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";
import { markNotificationRead } from "@/services/notifications/notificationsService";
import {
  getClientTargetPath,
  getSentText,
  getTargetName,
  getTargetPath,
  getTargetPermission,
} from "@/utils/notifications/notificationTarget";
import { showToast } from "@/utils/shared/showToast";

// One notification: who did what, the comment or note, and when. A click opens the task or lead and marks it as
// read, but it is only text when the role does not open that page. A client gets only what they can open.
// The check only marks it as read. An orange dot marks what is unread
export function NotificationRow({ notification }) {
  const queryClient = useQueryClient();
  const { id, type, actor, target, text, read_at, created_at } = notification;
  const { Icon, words, wordsWithoutPerson } = NOTIFICATION_TYPES[type];
  const isUnread = !read_at;
  const { isClient } = useAuth();
  const { can } = usePermission();
  const canOpen = isClient || can(getTargetPermission(notification));

  // Mark it as read, then load the list and the number on the bell again
  const readMutation = useMutation({
    mutationFn: () => markNotificationRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.NOTIFICATIONS }),
    onError: (error) => showToast("error", error.message),
  });

  const targetName = (
    <span className="font-semibold">
      {target.key ? <span className="whitespace-nowrap">{target.key} </span> : null}
      {getTargetName(notification, isClient)}
    </span>
  );

  const sentence = (
    <>
      {isUnread ? <span className="sr-only">Unread: </span> : null}
      {actor ? (
        <>
          <span className="font-semibold">{actor.name}</span> {words} {targetName}
        </>
      ) : (
        <>
          {targetName} {wordsWithoutPerson}
        </>
      )}
    </>
  );

  return (
    <li className="relative flex items-start gap-3 px-card py-2.5 transition-colors hover:bg-accent/50">
      <span
        className={cn(
          "relative flex size-9 shrink-0 items-center justify-center rounded-md",
          isUnread ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
        )}
      >
        <Icon className="size-4.5" aria-hidden="true" />
        {isUnread ? <span className="absolute -top-1 -right-1 size-2.5 rounded-full bg-orange ring-2 ring-card" /> : null}
      </span>
      <div className="min-w-0 flex-1 wrap-anywhere">
        {canOpen ? (
          <Link
            to={isClient ? getClientTargetPath(notification) : getTargetPath(notification)}
            onClick={() => (isUnread ? readMutation.mutate() : null)}
            className={cn("after:absolute after:inset-0", !isUnread && "text-muted-foreground")}
          >
            {sentence}
          </Link>
        ) : (
          <span className={cn(!isUnread && "text-muted-foreground")}>{sentence}</span>
        )}
        {text ? <p className="mt-1.5 line-clamp-3 border-l-2 pl-3 text-muted-foreground">{text}</p> : null}
        <p className="mt-1 text-xs text-muted-foreground">{getSentText(created_at)}</p>
      </div>
      {isUnread ? (
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          className="touch-area relative z-10"
          aria-label="Mark as read"
          title="Mark as read"
          disabled={readMutation.isPending}
          onClick={() => readMutation.mutate()}
        >
          {readMutation.isPending ? <LoadingSpinner size="sm" className="text-current" /> : <Check aria-hidden="true" />}
        </Button>
      ) : null}
    </li>
  );
}
