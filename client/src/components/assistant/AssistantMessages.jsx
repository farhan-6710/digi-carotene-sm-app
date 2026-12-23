import { useEffect, useRef } from "react";

import { AssistantReply } from "@/components/assistant/AssistantReply";
import { AssistantTypingBubble } from "@/components/assistant/AssistantTypingBubble";
import { BUBBLE, FOLLOW_DISTANCE_PX } from "@/constants/assistant/assistantChat";

// The chat so far. It follows a new answer, unless the user scrolled up
export function AssistantMessages({
  messages,
  status,
  error,
  onNavigate,
}) {
  const listRef = useRef(null);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, status, error]);

  useEffect(() => {
    const list = listRef.current;
    const scroller = list?.parentElement;
    if (!list || !scroller) return;
    const observer = new ResizeObserver(() => {
      const distanceFromEnd =
        scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
      if (distanceFromEnd < FOLLOW_DISTANCE_PX) {
        endRef.current?.scrollIntoView({ block: "end" });
      }
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={listRef} className="flex-1 space-y-4 px-4 py-5">
      {messages.map((message, index) =>
        message.role === "user" ? (
          <div key={message.id} className="flex animate-message-in justify-end">
            <p
              className={`${BUBBLE} rounded-br-md bg-primary whitespace-pre-wrap text-primary-foreground`}
            >
              {message.text}
            </p>
          </div>
        ) : (
          <AssistantReply
            key={message.id}
            message={message}
            live={status !== "idle" && index === messages.length - 1}
            onNavigate={onNavigate}
          />
        ),
      )}
      {status === "thinking" ? <AssistantTypingBubble /> : null}
      {error ? (
        <p
          role="alert"
          className="animate-message-in rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}
      <div ref={endRef} />
    </div>
  );
}
