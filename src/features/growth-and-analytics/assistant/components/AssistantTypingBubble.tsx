import { AssistantAvatar } from "@/features/growth-and-analytics/assistant/components/AssistantAvatar";
import { ASSISTANT_NAME } from "@/features/growth-and-analytics/assistant/constants/assistantSuggestions";

export function TypingBubble() {
  return (
    <div
      className="flex animate-message-in items-end gap-2"
      role="status"
      aria-label={`${ASSISTANT_NAME} is thinking`}
    >
      <AssistantAvatar />
      <span className="flex h-10 items-center gap-1 rounded-2xl rounded-bl-md border border-border bg-card px-4 shadow-xs">
        {[0, 1, 2].map((dot) => (
          <span
            key={dot}
            className="size-1.5 animate-bounce rounded-full bg-primary/60"
            style={{ animationDelay: `${dot * 140}ms` }}
          />
        ))}
      </span>
    </div>
  );
}
