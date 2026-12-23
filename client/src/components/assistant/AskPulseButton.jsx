import { useContext } from "react";

import { AssistantLogo } from "@/components/assistant/AssistantLogo";
import { Button } from "@/components/ui/button";
import { ASSISTANT_NAME } from "@/constants/assistant/assistantChat";
import { PulseContext } from "@/providers/pulseContext";

// "Ask Pulse" next to the title of a page with numbers. On a phone only its logo, which moves while an answer comes
export function AskPulseButton() {
  const pulse = useContext(PulseContext);
  if (!pulse) return null;

  return (
    <Button
      type="button"
      variant="outline"
      aria-haspopup="dialog"
      title={`Ask ${ASSISTANT_NAME} (Ctrl or ⌘ + J)`}
      onClick={pulse.open}
    >
      <AssistantLogo className="text-primary" active={pulse.isBusy} />
      <span className="sr-only sm:not-sr-only">Ask {ASSISTANT_NAME}</span>
    </Button>
  );
}
