import { CHAT_CONFIG } from "@/features/chat/constants/chatConfig";

const EMPTY = {
  projects: [],
  tasks: [],
  mentions: [],
};

function storageKey(actorKey) {
  return `${CHAT_CONFIG.dismissals.storageKeyPrefix}:${actorKey}`;
}

export function readChatInboxDismissals(actorKey) {
  if (!actorKey) return { ...EMPTY, projects: [], tasks: [], mentions: [] };
  try {
    const raw = localStorage.getItem(storageKey(actorKey));
    if (!raw) return { projects: [], tasks: [], mentions: [] };
    const parsed = JSON.parse(raw);
    return {
      projects: parsed.projects ?? [],
      tasks: parsed.tasks ?? [],
      mentions: parsed.mentions ?? [],
    };
  } catch {
    return { projects: [], tasks: [], mentions: [] };
  }
}

export function writeChatInboxDismissal(actorKey, kind, itemId) {
  const current = readChatInboxDismissals(actorKey);
  if (current[kind].includes(itemId)) return current;

  const next = {
    ...current,
    [kind]: [...current[kind], itemId],
  };

  try {
    localStorage.setItem(storageKey(actorKey), JSON.stringify(next));
  } catch {
    // Private mode — still return next for this session.
  }

  return next;
}
