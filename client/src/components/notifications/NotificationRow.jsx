import { Check } from "lucide-react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { NOTIFICATION_TYPES } from "@/constants/notifications/notificationTypes";
import { LEADS_PATH } from "@/constants/routes/crmRoutes";
import { TASKS_PATH } from "@/constants/routes/tasksRoutes";
import { cn } from "@/lib/utils";
import { getSentText, getTargetName } from "@/utils/notifications/notificationUtils";

// One notification: who did what, the comment or note, and when. A click opens the list with the task or lead and
// marks it as read. The check only marks it as read
export function NotificationRow({ notification, onRead }) {
  const { type, actor, target, text, read_at, created_at } = notification;
  const { Icon, words } = NOTIFICATION_TYPES[type];
  const isUnread = !read_at;
  const targetName = (
    <span className="font-semibold">
      {target.key ? <span className="whitespace-nowrap">{target.key} </span> : null}
      {getTargetName(notification)}
    </span>
  );

  return (
    <li className={cn("relative flex items-start gap-3 px-4 py-3.5 hover:bg-muted/60 sm:px-5", isUnread && "bg-secondary/45")}>
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-background text-primary">
        <Icon className="size-4.5" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1 wrap-anywhere">
        <Link
          to={target.type === "task" ? TASKS_PATH : LEADS_PATH}
          onClick={onRead}
          className={cn("after:absolute after:inset-0", !isUnread && "text-muted-foreground")}
        >
          {isUnread ? <span className="sr-only">Unread: </span> : null}
          {actor ? (
            <>
              <span className="font-semibold">{actor.name}</span> {words} {targetName}
            </>
          ) : (
            <>
              {targetName} {words}
            </>
          )}
        </Link>
        {text ? <p className="mt-1.5 border-l-2 pl-3 text-muted-foreground">{text}</p> : null}
        <p className="mt-1 text-xs text-muted-foreground">{getSentText(created_at)}</p>
      </div>
      {isUnread ? (
        <Button type="button" size="icon-sm" variant="ghost" className="touch-area relative z-10" aria-label="Mark as read" title="Mark as read" onClick={onRead}>
          <Check aria-hidden="true" />
        </Button>
      ) : null}
    </li>
  );
}
