import { FolderKanban, ListTodo, X } from "lucide-react";
import { Link } from "react-router";

import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getSentText } from "@/utils/notifications/notificationUtils";

// One row of the chat window: where it was written, who wrote what, and when. It opens the message, the cross hides it
export function ChatRow({ chat, link, isUnread, onOpen, onHide }) {
  const KindIcon = chat.kind === "task" ? ListTodo : FolderKanban;
  const author = chat.is_mine ? "You" : `${chat.author_name}${chat.is_client ? " (client)" : ""}`;

  return (
    <li className="flex items-center pr-3 transition-colors hover:bg-muted/50">
      <Link
        to={link}
        onClick={onOpen}
        className="flex min-w-0 flex-1 gap-3 py-3 pr-1 pl-5 outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset"
      >
        <PersonAvatar name={chat.author_name} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 max-sm:items-start">
            <KindIcon className="size-3.5 shrink-0 text-muted-foreground max-sm:mt-0.75" aria-hidden="true" />
            <span className="sr-only">{chat.kind === "task" ? "Task" : "Project"}</span>
            <p className={cn("min-w-0 flex-1 wrap-anywhere max-sm:line-clamp-2 sm:truncate", isUnread && "font-semibold")}>{chat.title}</p>
            {isUnread ? (
              <span className="size-2 shrink-0 rounded-full bg-attention max-sm:mt-1.5">
                <span className="sr-only">Unread</span>
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 line-clamp-2 wrap-anywhere text-muted-foreground">
            <span className="text-foreground">{author}:</span> {chat.body}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">{getSentText(chat.created_at)}</p>
        </div>
      </Link>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className="touch-area shrink-0 text-muted-foreground"
        title="Hide"
        aria-label={`Hide ${chat.title} from this list`}
        onClick={onHide}
      >
        <X aria-hidden="true" />
      </Button>
    </li>
  );
}
