import { useEffect, useState } from "react";
import { Outlet } from "react-router";

import { AssistantButton } from "@/components/assistant/AssistantButton";
import { AssistantSheet } from "@/components/assistant/AssistantSheet";
import { ASSISTANT_SHORTCUT_KEY } from "@/constants/assistant/assistantChat";
import { useAssistant } from "@/hooks/assistant/useAssistant";
import { PageHeaderButtonContext } from "@/providers/pageHeaderButtonContext";

// The pages with numbers in both portals: "Ask Pulse" stands next to their title, and Ctrl or ⌘ + J opens it too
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
      <PageHeaderButtonContext
        value={<AssistantButton isBusy={assistant.chat.status !== "idle"} onClick={() => setIsOpen(true)} />}
      >
        <Outlet />
      </PageHeaderButtonContext>
      <AssistantSheet isOpen={isOpen} onOpenChange={setIsOpen} assistant={assistant} />
    </>
  );
}
