// Digi Carotene has DC-142, every other organisation TASK-142. Other prefixes stay text, such as COVID-19
const TASK_KEY_PATTERN = /\b(?:DC|TASK)-\d+\b/g;

// Unique task keys (DC-142) written in the given texts
export function extractTaskKeys(texts) {
  return [...new Set(texts.flatMap((text) => text.match(TASK_KEY_PATTERN) ?? []))];
}

// Keys in the comments that are visible (not deleted) in the given threads
export function keysInThreads(threads) {
  return extractTaskKeys(
    threads.flatMap((thread) =>
      [thread.root, ...thread.replies].filter((message) => !message.deleted_at).map((message) => message.body),
    ),
  );
}

// Split text so task keys can render as chips
export function splitTextWithTaskKeys(text) {
  const parts = [];
  let last = 0;
  for (const match of text.matchAll(TASK_KEY_PATTERN)) {
    const index = match.index ?? 0;
    if (index > last) parts.push({ text: text.slice(last, index), key: null });
    parts.push({ text: match[0], key: match[0] });
    last = index + match[0].length;
  }
  if (last < text.length || parts.length === 0) parts.push({ text: text.slice(last), key: null });
  return parts;
}
