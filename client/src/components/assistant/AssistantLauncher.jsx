import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { RotateCcw } from "lucide-react";

import { AssistantComposer } from "@/components/assistant/AssistantComposer";
import { AssistantLogo } from "@/components/assistant/AssistantLogo";
import { AssistantMessages } from "@/components/assistant/AssistantMessages";
import { AssistantStatusLine } from "@/components/assistant/AssistantStatusLine";
import { AssistantWelcome } from "@/components/assistant/AssistantWelcome";
import {
  ASSISTANT_NAME,
  ASSISTANT_SHORTCUT_KEY,
} from "@/constants/assistant/assistantSuggestions";
import { useAssistant } from "@/hooks/assistant/useAssistant";
import { useAuth } from "@/hooks/auth/useAuth";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

// The round button at the bottom right, and the chat with Pulse that it opens
export function AssistantLauncher() {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const { chat, ask, reset } = useAssistant(open);
  const hasChat = chat.messages.length > 0;
  const isBusy = chat.status !== "idle";

  useEffect(() => {
    function onKeyDown(event) {
      if (
        event.key.toLowerCase() === ASSISTANT_SHORTCUT_KEY &&
        (event.metaKey || event.ctrlKey)
      ) {
        event.preventDefault();
        setOpen((current) => !current);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Portal to body so `fixed` is viewport-relative (page motion uses transform).
  return createPortal(
    <Sheet open={open} onOpenChange={setOpen}>
      <Button
        size="icon-lg"
        aria-label={`Open ${ASSISTANT_NAME} (⌘J)`}
        title={`${ASSISTANT_NAME} (⌘J)`}
        onClick={() => setOpen(true)}
        className="fixed right-5 bottom-5 z-40 size-14 rounded-full shadow-lg transition-transform hover:scale-105 sm:right-7 sm:bottom-7"
      >
        <AssistantLogo className="size-7" active={isBusy} />
      </Button>

      <SheetContent className="w-full gap-0 overflow-hidden bg-background p-0 sm:inset-y-3 sm:right-3 sm:h-auto sm:max-w-md sm:rounded-2xl sm:border sm:shadow-xl">
        <header className="flex shrink-0 items-center gap-3 border-b border-border px-5 py-4 pr-14">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-card text-primary shadow-xs">
            <AssistantLogo className="size-6" active={isBusy} />
          </span>
          <div className="min-w-0 flex-1">
            <SheetTitle className="text-lg leading-tight">
              {ASSISTANT_NAME}
            </SheetTitle>
            <AssistantStatusLine status={chat.status} />
          </div>
          {hasChat ? (
            <Button
              variant="ghost"
              size="icon"
              onClick={reset}
              aria-label="Start a new chat"
              className="text-muted-foreground"
            >
              <RotateCcw aria-hidden="true" />
            </Button>
          ) : null}
        </header>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          {hasChat ? (
            <AssistantMessages
              messages={chat.messages}
              status={chat.status}
              error={chat.error}
              onNavigate={() => setOpen(false)}
            />
          ) : (
            <AssistantWelcome name={user?.email?.split("@")[0]} onAsk={ask} />
          )}
        </div>

        <AssistantComposer disabled={isBusy} onSend={ask} />
      </SheetContent>
    </Sheet>,
    document.body,
  );
}
