import { useEffect, useRef } from "react";

import { AssistantReply } from "@/features/growth-and-analytics/assistant/components/AssistantReply";
import { TypingBubble } from "@/features/growth-and-analytics/assistant/components/AssistantTypingBubble";
import {
  BUBBLE,
  FOLLOW_DISTANCE_PX,
} from "@/features/growth-and-analytics/assistant/constants/assistantMessages";
import type { AssistantMessagesProps } from "@/features/growth-and-analytics/assistant/types/components";

export function AssistantMessages({
  messages,
  status,
  streamingId,
  error,
  onNavigate,
}: AssistantMessagesProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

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
      {messages.map((message) =>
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
            live={message.id === streamingId}
            onNavigate={onNavigate}
          />
        ),
      )}
      {status === "thinking" ? <TypingBubble /> : null}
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
