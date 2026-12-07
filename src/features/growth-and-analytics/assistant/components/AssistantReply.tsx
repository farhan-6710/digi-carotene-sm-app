import { AssistantAvatar } from "@/features/growth-and-analytics/assistant/components/AssistantAvatar";
import { AssistantRichText } from "@/features/growth-and-analytics/assistant/components/AssistantRichText";
import { BUBBLE } from "@/features/growth-and-analytics/assistant/constants/assistantMessages";
import { useTypewriter } from "@/features/growth-and-analytics/assistant/hooks/useTypewriter";
import type { AssistantReplyProps } from "@/features/growth-and-analytics/assistant/types/components";

export function AssistantReply({ message, live, onNavigate }: AssistantReplyProps) {
  const { text, isTyping } = useTypewriter(message.text, live);
  return (
    <div className="flex animate-message-in items-end gap-2">
      <AssistantAvatar />
      <div
        className={`${BUBBLE} min-w-0 rounded-bl-md border border-border bg-card`}
      >
        <AssistantRichText
          text={text}
          onNavigate={onNavigate}
          streaming={live || isTyping}
        />
      </div>
    </div>
  );
}
