import { useEffect, useState } from "react";
import { Outlet } from "react-router";

import { AssistantSheet } from "@/components/assistant/AssistantSheet";
import { ASSISTANT_SHORTCUT_KEY } from "@/constants/assistant/assistantChat";
import { useAssistant } from "@/hooks/assistant/useAssistant";
import { PulseContext } from "@/providers/pulseContext";

// The pages with numbers in both portals: AskPulseButton in their title row opens Pulse, and so does Ctrl or ⌘ + J
export function PagesWithPulse() {
  const [isOpen, setIsOpen] = useState(false);
  const assistant = useAssistant(isOpen);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key.toLowerCase() !== ASSISTANT_SHORTCUT_KEY || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      setIsOpen((current) => !current);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <>
      <PulseContext value={{ isBusy: assistant.chat.status !== "idle", open: () => setIsOpen(true) }}>
        <Outlet />
      </PulseContext>
      <AssistantSheet isOpen={isOpen} onOpenChange={setIsOpen} assistant={assistant} />
    </>
  );
}
