import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MessageCircle, X } from "lucide-react";

import { ChatList } from "@/components/chat/ChatList";
import { ChatTabs } from "@/components/chat/ChatTabs";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { Button } from "@/components/ui/button";
import { CHAT_TABS } from "@/constants/chat/chatTabs";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchChats } from "@/services/chat/chatsService";
import { getShownChats } from "@/utils/chat/hiddenChats";

// The small chat window: the person's projects, tasks and mentions, one tab each
export function ChatWindow({ activeTab, onTabChange, hidden, onHide, mentionCount, onClose }) {
  const [chatToHide, setChatToHide] = useState(null);

  // Fetch the chats. The icon uses the same query
  const chats = useQuery({ queryKey: QUERY_KEYS.CHATS, queryFn: fetchChats });

  return (
    <div
      className="fixed right-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-50 flex h-[80dvh] max-h-[calc(100dvh-9rem-env(safe-area-inset-bottom))] w-[calc(100vw-2rem)] max-w-[380px] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-floating md:bottom-4"
      role="dialog"
      aria-label="Chats"
    >
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-border/60 px-4 py-3">
        <div className="flex items-center gap-2">
          <MessageCircle className="size-4 text-primary" aria-hidden />
          <h2 className="text-sm font-semibold text-foreground">Chats</h2>
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Close chats"
          onClick={onClose}
        >
          <X className="size-4" aria-hidden />
        </Button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {chats.isPending ? <RowsSkeleton rows={4} className="px-4" /> : null}
        {chats.isError ? (
          <div className="p-4">
            <ErrorBanner message={chats.error.message} onRetry={() => void chats.refetch()} />
          </div>
        ) : null}
        {chats.data ? (
          <ChatList
            key={activeTab}
            chats={getShownChats(chats.data, hidden, activeTab)}
            emptyMessage={CHAT_TABS.find((tab) => tab.id === activeTab).emptyMessage}
            onOpen={onClose}
            onHide={setChatToHide}
          />
        ) : null}
      </div>

      <ChatTabs activeTab={activeTab} onTabChange={onTabChange} mentionCount={mentionCount} />

      <ConfirmDialog
        open={Boolean(chatToHide)}
        onOpenChange={(open) => {
          if (!open) setChatToHide(null);
        }}
        title="Remove from chats?"
        description={`${chatToHide ? `“${chatToHide.title}”` : "This item"} will be hidden from this chat window. The original conversation is not deleted.`}
        confirmLabel="Remove"
        confirmVariant="destructive"
        onConfirm={() => {
          onHide(chatToHide.id);
          setChatToHide(null);
        }}
      />
    </div>
  );
}
