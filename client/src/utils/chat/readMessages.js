// The messages a person has opened from their chat window, kept in this browser as a list of ids
const getStorageKey = (personId) => `digi-carotene.chat.readMessages:${personId}`;

// The window shows about 120 messages, so older ids are never needed again
const MAX_SAVED = 500;

// Get the ids of the opened messages. Nothing is read when the browser's storage is blocked or broken
export function getReadMessageIds(personId) {
  try {
    const saved = JSON.parse(localStorage.getItem(getStorageKey(personId)));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

// Mark messages as read and give back all ids
export function markMessagesRead(personId, messageIds) {
  const readIds = [...new Set([...getReadMessageIds(personId), ...messageIds])].slice(-MAX_SAVED);
  try {
    localStorage.setItem(getStorageKey(personId), JSON.stringify(readIds));
  } catch {
    // Blocked storage: they stay read until the page is loaded again
  }
  return readIds;
}

// The messages of others that were not opened yet
export const getUnreadChats = (chats, readIds) =>
  chats.filter((chat) => !chat.is_mine && !readIds.includes(chat.message_id));
