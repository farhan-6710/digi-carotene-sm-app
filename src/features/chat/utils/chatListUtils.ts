import type { ChatTabId } from "@/features/chat/constants/chatConfig";
import type { ChatDismissedSets, ChatInboxSnapshot, ChatListItem } from "@/features/chat/types/types";

/** "Dec 7, 3:05 PM" in the viewer's locale; blank if the date is invalid. */
export function formatChatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  } catch {
    return "";
  }
}

/** Rows for the active tab, without items the user dismissed. */
export function toChatListItems(tab: ChatTabId, inbox: ChatInboxSnapshot, dismissed: ChatDismissedSets): ChatListItem[] {
  if (tab === "mentions") {
    return inbox.mentions
      .filter((item) => !dismissed.mentions.has(item.id))
      .map((item) => ({ id: item.id, title: item.title, preview: item.body, href: item.href, meta: formatChatTime(item.createdAt) }));
  }
  const threads = tab === "projects" ? inbox.projectThreads : inbox.taskThreads;
  return threads
    .filter((thread) => !dismissed[tab].has(thread.id))
    .map((thread) => ({
      id: thread.id,
      title: thread.title,
      preview: thread.preview,
      href: thread.href,
      meta: formatChatTime(thread.updatedAt),
    }));
}
