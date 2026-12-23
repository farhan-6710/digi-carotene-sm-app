import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MessageCircle } from "lucide-react";

import { ChatsSheet } from "@/components/chat/ChatsSheet";
import { ButtonTooltip } from "@/components/shared/ButtonTooltip";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { fetchChats } from "@/services/chat/chatsService";
import { getShownChats, hideChat, readHiddenChats } from "@/utils/chat/hiddenChats";
import { getReadMessageIds, getUnreadChats, markMessagesRead } from "@/utils/chat/readMessages";

// The chat icon in the header, with the number of unread mentions, and the chat window it opens
export function ChatHeaderButton() {
  const { teamMemberId, clientId } = useAuth();
  const personId = teamMemberId ?? clientId;
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("mentions");
  // Both by person, because another one can sign in on the same page
  const [hiddenByPerson, setHiddenByPerson] = useState({});
  const [readByPerson, setReadByPerson] = useState({});
  const hidden = hiddenByPerson[personId] ?? readHiddenChats(personId);
  const readIds = readByPerson[personId] ?? getReadMessageIds(personId);

  // Fetch the chats for the number on the icon
  const chats = useQuery({ queryKey: QUERY_KEYS.CHATS, queryFn: fetchChats });
  const unreadCount = getUnreadChats(getShownChats(chats.data, hidden, "mentions"), readIds).length;

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <ButtonTooltip label="Chat">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={unreadCount > 0 ? `Open chats, ${unreadCount} unread mentions` : "Open chats"}
          aria-haspopup="dialog"
          onClick={() => setIsOpen(true)}
        >
          <MessageCircle className="size-4" aria-hidden="true" />
          {unreadCount > 0 ? (
            <span className="absolute -right-1 -top-2 flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full raised-icon [--face:var(--primary)] px-1 text-xs font-semibold leading-none text-primary-foreground">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          ) : null}
        </Button>
      </ButtonTooltip>
      <ChatsSheet
        activeTab={activeTab}
        onTabChange={setActiveTab}
        hidden={hidden}
        onHide={(chatId) => setHiddenByPerson({ [personId]: hideChat(personId, activeTab, chatId) })}
        readIds={readIds}
        onRead={(messageIds) => setReadByPerson({ [personId]: markMessagesRead(personId, messageIds) })}
        onClose={() => setIsOpen(false)}
      />
    </Sheet>
  );
}
