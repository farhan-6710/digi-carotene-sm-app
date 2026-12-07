import { useMemo, useState } from "react";
import { MessageCircle, X } from "lucide-react";

import { ChatBottomTabs } from "@/features/chat/components/ChatBottomTabs";
import { ChatThreadList } from "@/features/chat/components/ChatThreadList";
import { CHAT_CONFIG, CHAT_EMPTY_MESSAGES } from "@/features/chat/constants/chatConfig";
import { useChatInbox } from "@/features/chat/hooks/useChatInbox";
import { useChatPanel } from "@/features/chat/hooks/useChatPanel";
import { toChatListItems } from "@/features/chat/utils/chatListUtils";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";
import { cn } from "@/shared/lib/utils";
import { Button } from "@/shared/ui/button";

export function ChatMiniWindow() {
  const {
    isOpen,
    close,
    activeTab,
    setActiveTab,
    dismissalsEnabled,
    dismissedSets,
    dismissItem,
  } = useChatPanel();
  const { inbox, isLoading, error } = useChatInbox();
  const [pendingDismissId, setPendingDismissId] = useState<string | null>(null);

  const listItems = useMemo(
    () => toChatListItems(activeTab, inbox, dismissedSets),
    [activeTab, dismissedSets, inbox],
  );
  const mentionCount = useMemo(
    () => toChatListItems("mentions", inbox, dismissedSets).length,
    [dismissedSets, inbox],
  );

  if (!isOpen) return null;

  const { panel } = CHAT_CONFIG;
  const pendingItem = listItems.find((item) => item.id === pendingDismissId);

  const confirmDismiss = () => {
    if (!pendingDismissId) return;
    dismissItem(activeTab, pendingDismissId);
    setPendingDismissId(null);
  };

  return (
    <div
      className={cn(
        panel.positionClass,
        panel.zIndexClass,
        panel.widthClass,
        panel.maxWidthClass,
        panel.heightClass,
        "flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-xl",
      )}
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
          size="sm"
          className="size-8 rounded-full p-0"
          aria-label="Close chats"
          onClick={close}
        >
          <X className="size-4" aria-hidden />
        </Button>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {error ? (
          <p className="px-4 py-6 text-center text-sm text-destructive">
            {error}
          </p>
        ) : (
          <ChatThreadList
            items={listItems}
            emptyMessage={CHAT_EMPTY_MESSAGES[activeTab]}
            isLoading={isLoading}
            onNavigate={close}
            onDismissRequest={
              dismissalsEnabled
                ? (itemId) => setPendingDismissId(itemId)
                : undefined
            }
          />
        )}
      </div>

      <ChatBottomTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        counts={{ mentions: mentionCount }}
      />

      <ConfirmationModal
        open={Boolean(pendingDismissId)}
        onOpenChange={(open) => {
          if (!open) setPendingDismissId(null);
        }}
        title="Remove from chats?"
        description={
          pendingItem
            ? `“${pendingItem.title}” will be hidden from this chat window. The original conversation is not deleted.`
            : "This item will be hidden from this chat window. The original conversation is not deleted."
        }
        confirmLabel="Remove"
        confirmVariant="destructive"
        onConfirm={confirmDismiss}
      />
    </div>
  );
}
