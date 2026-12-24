import { useRef } from "react";
import { SquarePen } from "lucide-react";

import { AssistantComposer } from "@/components/assistant/AssistantComposer";
import { AssistantMessages } from "@/components/assistant/AssistantMessages";
import { AssistantWelcome } from "@/components/assistant/AssistantWelcome";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ASSISTANT_NAME } from "@/constants/assistant/assistantChat";

// The chat with Pulse about the open page. assistant: the result of useAssistant
export function AssistantSheet({ isOpen, onOpenChange, assistant }) {
  const { chat, topic, ask, askAgain, stop, reset } = assistant;
  const inputRef = useRef(null);
  const hasChat = chat.messages.length > 0;

  function startAgain() {
    reset();
    inputRef.current?.focus();
  }

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader className="flex-row items-center justify-between gap-3 py-4">
          <div className="min-w-0">
            <SheetTitle>{ASSISTANT_NAME}</SheetTitle>
            <SheetDescription className="text-xs">About {topic.about}</SheetDescription>
          </div>
          {hasChat ? (
            <Button type="button" variant="outline" size="sm" title="New chat" onClick={startAgain}>
              <SquarePen aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">New chat</span>
            </Button>
          ) : null}
        </SheetHeader>

        {/* A size container: the last question and its answer are at least as high as this area */}
        <div className="min-h-0 flex-1 overflow-y-auto [container-type:size]">
          {hasChat ? (
            <AssistantMessages chat={chat} onAskAgain={askAgain} onNavigate={() => onOpenChange(false)} />
          ) : (
            <AssistantWelcome topic={topic} onAsk={ask} />
          )}
        </div>

        <AssistantComposer inputRef={inputRef} about={topic.about} isBusy={chat.status !== "idle"} onSend={ask} onStop={stop} />
      </SheetContent>
    </Sheet>
  );
}
