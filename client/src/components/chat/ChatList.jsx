import { X } from "lucide-react";
import { Link } from "react-router";

import { DataTableEmpty } from "@/components/shared/DataTableEmpty";
import { PagedList } from "@/components/shared/PagedList";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/useAuth";
import { getChatLink } from "@/utils/chat/chatLink";

// "Dec 7, 3:05 PM", in the reader's own language
const formatChatTime = (date) =>
  new Date(date).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

// The rows of one tab of the chat window. A row opens its task or project, the cross hides it
export function ChatList({ chats, emptyMessage, onOpen, onHide }) {
  const { isClient } = useAuth();

  if (chats.length === 0) {
    return <DataTableEmpty picture="no-messages" message={emptyMessage} />;
  }

  return (
    <PagedList
      rows={chats}
      renderRow={(chat) => (
        <li key={chat.id} className="flex items-stretch gap-1 pr-1">
          <Link
            to={getChatLink(chat, isClient)}
            onClick={onOpen}
            className="min-w-0 flex-1 px-4 py-3 transition hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="truncate text-sm font-medium text-foreground">{chat.title}</p>
              <span className="shrink-0 text-xs text-muted-foreground">{formatChatTime(chat.created_at)}</span>
            </div>
            <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{chat.body}</p>
          </Link>
          <div className="flex shrink-0 items-center pr-2">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              className="text-muted-foreground hover:text-foreground"
              aria-label={`Remove ${chat.title} from chats`}
              onClick={() => onHide(chat)}
            >
              <X className="size-3.5" aria-hidden />
            </Button>
          </div>
        </li>
      )}
    />
  );
}
