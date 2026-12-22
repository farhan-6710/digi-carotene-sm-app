const STORAGE_KEY = "digi-carotene-pulse-chats";

const EMPTY = {
  messages: [],
  history: [],
};

function readStore() {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return { sessions: {} };
    const parsed = JSON.parse(raw);
    if (!parsed.sessions || typeof parsed.sessions !== "object") {
      return { sessions: {} };
    }
    return { sessions: parsed.sessions };
  } catch {
    return { sessions: {} };
  }
}

function writeStore(store) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Quota / private mode — chat still works in memory.
  }
}

function normalizeSession(value) {
  if (!value) return EMPTY;
  return {
    messages: Array.isArray(value.messages) ? value.messages : [],
    history: Array.isArray(value.history) ? value.history : [],
  };
}

/** Per-tab, per-entity chat: survives reload, cleared when the tab closes. */
export function loadAssistantSession(scopeKey) {
  return normalizeSession(readStore().sessions[scopeKey]);
}

export function saveAssistantSession(scopeKey, state) {
  const store = readStore();
  store.sessions[scopeKey] = {
    messages: state.messages,
    history: state.history,
  };
  writeStore(store);
}

export function clearAssistantSession(scopeKey) {
  const store = readStore();
  delete store.sessions[scopeKey];
  writeStore(store);
}
