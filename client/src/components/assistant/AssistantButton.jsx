import { AssistantLogo } from "@/components/assistant/AssistantLogo";
import { Button } from "@/components/ui/button";
import { ASSISTANT_NAME } from "@/constants/assistant/assistantChat";

// "Ask Pulse" next to the title of a page with numbers. On a phone only its logo, which moves while an answer comes
export function AssistantButton({ isBusy, onClick }) {
  return (
    <Button
      type="button"
      variant="outline"
      aria-haspopup="dialog"
      title={`Ask ${ASSISTANT_NAME} (Ctrl or ⌘ + J)`}
      onClick={onClick}
      className="max-sm:w-10 max-sm:px-0"
    >
      <AssistantLogo className="text-primary" active={isBusy} />
      <span className="sr-only sm:not-sr-only">Ask {ASSISTANT_NAME}</span>
    </Button>
  );
}
