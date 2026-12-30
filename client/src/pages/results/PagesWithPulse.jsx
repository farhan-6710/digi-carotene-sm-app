import { useEffect, useState } from "react";
import { Outlet } from "react-router";

import { AssistantSheet } from "@/components/assistant/AssistantSheet";
import { ASSISTANT_SHORTCUT_KEY } from "@/constants/assistant/assistantChat";
import { useAssistant } from "@/hooks/assistant/useAssistant";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePermission } from "@/hooks/shared/usePermission";
import { PulseContext } from "@/providers/pulseContext";

// The pages with numbers in both portals: AskPulseButton in their title row opens Pulse, and so does Ctrl or ⌘ + J.
// Pulse answers from the results, so the team needs a role that may read them. Every client may ask
export function PagesWithPulse() {
  const [isOpen, setIsOpen] = useState(false);
  const assistant = useAssistant(isOpen);
  const { isClient } = useAuth();
  const { can } = usePermission();
  const canAskPulse = isClient || can("results.read");

  useEffect(() => {
    if (!canAskPulse) return undefined;
    function onKeyDown(event) {
      if (event.key.toLowerCase() !== ASSISTANT_SHORTCUT_KEY || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      setIsOpen((current) => !current);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [canAskPulse]);

  return (
    <>
      <PulseContext value={canAskPulse ? { isBusy: assistant.chat.status !== "idle", open: () => setIsOpen(true) } : null}>
        <Outlet />
      </PulseContext>
      {canAskPulse ? <AssistantSheet isOpen={isOpen} onOpenChange={setIsOpen} assistant={assistant} /> : null}
    </>
  );
}
