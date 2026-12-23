import { AssistantAnswerText } from "@/components/assistant/AssistantAnswerText";
import { useTypewriter } from "@/hooks/assistant/useTypewriter";

// One answer of Pulse, over the whole width so that tables fit. A new one appears as if it is being typed
export function AssistantAnswer({ message, isNew, onNavigate }) {
  const text = useTypewriter(message.text, isNew);
  return <AssistantAnswerText text={text} onNavigate={onNavigate} />;
}
