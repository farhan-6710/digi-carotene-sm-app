import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { ChatRow } from "@/components/chat/ChatRow";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { DataTableEmpty } from "@/components/shared/DataTableEmpty";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { PagedList } from "@/components/shared/PagedList";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { Button } from "@/components/ui/button";
import { SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { CHAT_TABS } from "@/constants/chat/chatTabs";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { fetchChats } from "@/services/chat/chatsService";
import { getChatLink } from "@/utils/chat/chatLink";
import { getShownChats } from "@/utils/chat/hiddenChats";
import { getUnreadChats } from "@/utils/chat/readMessages";

// The chat window: the messages that mention the person, and the projects and tasks where they wrote.
// hidden, readIds: what the person hid and opened before
export function ChatsSheet({ activeTab, onTabChange, hidden, onHide, readIds, onRead, onClose }) {
  const { isClient } = useAuth();
  const [chatToHide, setChatToHide] = useState(null);
  const listRef = useRef(null);

  // Fetch the chats. The icon in the header uses the same query
  const chats = useQuery({ queryKey: QUERY_KEYS.CHATS, queryFn: fetchChats });

  const tab = CHAT_TABS.find(({ id }) => id === activeTab);
  const rows = getShownChats(chats.data, hidden, activeTab);
  const unread = getUnreadChats(rows, readIds);
  const tabs = CHAT_TABS.map(({ id, label }) => {
    const count = getUnreadChats(getShownChats(chats.data, hidden, id), readIds).length;
    return { id, label, count: count > 0 ? count : undefined };
  });

  function hideRow() {
    onHide(chatToHide.id);
    setChatToHide(null);
    // The row that had the keyboard focus is gone, so the list gets it, once the question is closed
    requestAnimationFrame(() => listRef.current?.focus());
  }

  return (
    <SheetContent>
      <SheetHeader className="gap-3 pb-3">
        <SheetTitle>Chats</SheetTitle>
        <div className="flex">
          <ViewSwitch label="Which chats" items={tabs} value={activeTab} onChange={onTabChange} />
        </div>
        <div className="-mr-9 flex min-h-8 items-center justify-between gap-3 text-xs">
          <SheetDescription className="text-xs">{tab.description}</SheetDescription>
          {unread.length > 0 ? (
            <Button
              type="button"
              variant="link"
              size="inline"
              className="shrink-0 text-xs"
              onClick={() => onRead(unread.map((chat) => chat.message_id))}
            >
              Mark all as read
            </Button>
          ) : null}
        </div>
      </SheetHeader>

      <div ref={listRef} tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto outline-none">
        {chats.isPending ? <RowsSkeleton rows={6} className="px-5" /> : null}
        {chats.isError ? (
          <div className="p-5">
            <ErrorBanner message={chats.error.message} onRetry={() => void chats.refetch()} />
          </div>
        ) : null}
        {chats.data && rows.length === 0 ? <DataTableEmpty picture="no-messages" message={tab.emptyMessage} /> : null}
        {rows.length > 0 ? (
          <PagedList
            key={activeTab}
            rows={rows}
            renderRow={(chat) => (
              <ChatRow
                key={chat.id}
                chat={chat}
                link={getChatLink(chat, isClient)}
                isUnread={unread.includes(chat)}
                onOpen={() => {
                  onRead([chat.message_id]);
                  onClose();
                }}
                onHide={() => setChatToHide(chat)}
              />
            )}
          />
        ) : null}
      </div>

      <ConfirmDialog
        open={Boolean(chatToHide)}
        onOpenChange={() => setChatToHide(null)}
        title="Hide from this list?"
        description={tab.hideText}
        confirmLabel="Hide"
        onConfirm={hideRow}
      />
    </SheetContent>
  );
}
