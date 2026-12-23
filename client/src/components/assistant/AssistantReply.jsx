import { AssistantAvatar } from "@/components/assistant/AssistantAvatar";
import { AssistantRichText } from "@/components/assistant/AssistantRichText";
import { BUBBLE } from "@/constants/assistant/assistantChat";
import { useTypewriter } from "@/hooks/assistant/useTypewriter";

// One answer of Pulse. A new one appears as if it is being typed
export function AssistantReply({ message, live, onNavigate }) {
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
