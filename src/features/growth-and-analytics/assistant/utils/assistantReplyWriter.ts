import type { AssistantState } from "@/features/growth-and-analytics/assistant/types/tools";

/**
 * Writes one streamed assistant reply into the chat: the first piece adds the message,
 * later pieces replace its text. After a tool step the next piece starts a new paragraph.
 */
export function createReplyWriter(state: AssistantState) {
  const { messagesRef, setMessages, persist, setStreamingId, setStatus, statusRef } = state;
  const replyId = crypto.randomUUID();
  let shown = "";
  let paragraphBreak = false;

  function showText(piece: string) {
    const isFirst = !shown;
    shown = `${shown}${paragraphBreak && shown ? "\n\n" : ""}${piece}`;
    paragraphBreak = false;
    const text = shown;
    const updated = isFirst
      ? [
          ...messagesRef.current,
          { id: replyId, role: "assistant" as const, text },
        ]
      : messagesRef.current.map((message) =>
          message.id === replyId ? { ...message, text } : message,
        );
    setMessages(updated);
    persist(updated);
    setStreamingId(replyId);
    setStatus("streaming");
    statusRef.current = "streaming";
  }

  return {
    showText,
    breakParagraph: () => {
      paragraphBreak = true;
    },
    hasText: () => Boolean(shown),
  };
}
