// The chats a person removed from their chat window, kept in this browser as { projects, tasks, mentions }.
// Each list holds the ids of the hidden rows
const getStorageKey = (personId) => `digi-carotene.chat.inboxDismissals:${personId}`;

const toList = (value) => (Array.isArray(value) ? value : []);

// Get the hidden chats of a person. Nothing is hidden when the browser's storage is blocked or broken
export function readHiddenChats(personId) {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(getStorageKey(personId)));
  } catch {
    // Blocked storage or broken text: start with nothing hidden
  }
  return {
    projects: toList(saved?.projects),
    tasks: toList(saved?.tasks),
    mentions: toList(saved?.mentions),
  };
}

// Hide one row of a tab and give back all hidden chats
export function hideChat(personId, tab, chatId) {
  const hidden = readHiddenChats(personId);
  const next = { ...hidden, [tab]: [...new Set([...hidden[tab], chatId])] };
  try {
    localStorage.setItem(getStorageKey(personId), JSON.stringify(next));
  } catch {
    // Blocked storage: it stays hidden until the page is loaded again
  }
  return next;
}

// The rows of a tab without the hidden ones. `chats` is undefined until they are loaded
export function getShownChats(chats, hidden, tab) {
  return (chats?.[tab] ?? []).filter((chat) => !hidden[tab].includes(chat.id));
}
