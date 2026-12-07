import { createContext } from "react";

import type { ChatTabId } from "@/features/chat/constants/chatConfig";
import type { ChatDismissedSets } from "@/features/chat/types/types";

export type ChatPanelContextValue = {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  activeTab: ChatTabId;
  setActiveTab: (tab: ChatTabId) => void;
  dismissalsEnabled: boolean;
  dismissedSets: ChatDismissedSets;
  dismissItem: (kind: ChatTabId, itemId: string) => void;
};

export const ChatPanelContext = createContext<ChatPanelContextValue | null>(
  null,
);
