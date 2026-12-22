import { MAX_HISTORY } from "@/constants/assistant/assistantChat";

/** Last MAX_HISTORY contents, starting on a user message with text so the model sees a whole turn. */
export function trimHistory(history) {
  if (history.length <= MAX_HISTORY) return history;
  const start = history.findIndex(
    (content, index) =>
      index >= history.length - MAX_HISTORY &&
      content.role === "user" &&
      content.parts.some((part) => part.text),
  );
  return start > 0 ? history.slice(start) : history;
}
