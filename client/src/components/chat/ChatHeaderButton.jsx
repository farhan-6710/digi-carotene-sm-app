import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MessageCircle } from "lucide-react";

import { ChatWindow } from "@/components/chat/ChatWindow";
import { ButtonTooltip } from "@/components/shared/ButtonTooltip";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { fetchChats } from "@/services/chat/chatsService";
import { getShownChats, hideChat, readHiddenChats } from "@/utils/chat/hiddenChats";

// The chat icon in the header, with the number of mentions, and the chat window it opens
export function ChatHeaderButton() {
  const { teamMemberId, clientId } = useAuth();
  const personId = teamMemberId ?? clientId;
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("mentions");
  const [hiddenByPerson, setHiddenByPerson] = useState({});
  const hidden = hiddenByPerson[personId] ?? readHiddenChats(personId);

  // Fetch the chats for the number on the icon
  const chats = useQuery({ queryKey: QUERY_KEYS.CHATS, queryFn: fetchChats });
  const mentionCount = getShownChats(chats.data, hidden, "mentions").length;
  const label = isOpen ? "Close chats" : "Open chats";

  return (
    <>
      <ButtonTooltip label="Chat">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={mentionCount > 0 ? `Open chats, ${mentionCount} mentions` : label}
          aria-pressed={isOpen}
          onClick={() => setIsOpen(!isOpen)}
        >
          <MessageCircle className="size-4" aria-hidden="true" />
          {mentionCount > 0 ? (
            <span className="absolute -right-1 -top-2 flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full raised-icon [--face:var(--primary)] px-1 text-xs font-semibold leading-none text-primary-foreground">
              {mentionCount > 9 ? "9+" : mentionCount}
            </span>
          ) : null}
        </Button>
      </ButtonTooltip>
      {isOpen ? (
        <ChatWindow
          activeTab={activeTab}
          onTabChange={setActiveTab}
          hidden={hidden}
          onHide={(chatId) => setHiddenByPerson({ [personId]: hideChat(personId, activeTab, chatId) })}
          mentionCount={mentionCount}
          onClose={() => setIsOpen(false)}
        />
      ) : null}
    </>
  );
}
