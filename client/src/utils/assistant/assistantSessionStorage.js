import { getSession } from "@/lib/session";

// Every chat with Pulse in this tab, by what was open: { userId, sessions: { [chatScope]: { messages, history } } }.
// They survive a reload and go when the tab closes, or when someone signs out. userId says whose they are
const STORAGE_KEY = "digi-carotene-pulse-chats";

const toList = (value) => (Array.isArray(value) ? value : []);

const getUserId = () => getSession()?.user?.id;

// Chats of someone else are never shown: that person may have signed out in another tab while this one was closed
function readSessions() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
    return saved?.userId && saved.userId === getUserId() ? (saved.sessions ?? {}) : {};
  } catch {
    return {}; // the browser blocks storage, or the text is broken: start with no chats
  }
}

export function loadChat(chatScope) {
  const saved = readSessions()[chatScope];
  return { messages: toList(saved?.messages), history: toList(saved?.history) };
}

// An empty chat is removed
export function saveChat(chatScope, { messages, history }) {
  const sessions = { ...readSessions(), [chatScope]: messages.length ? { messages, history } : undefined };
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ userId: getUserId(), sessions }));
  } catch {
    // The browser blocks storage or it is full: the chat still works until the page is left
  }
}

// Removes every chat, so the next person who signs in in this tab can't read them
export function removeChats() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // The browser blocks storage, so there is nothing to remove
  }
}
