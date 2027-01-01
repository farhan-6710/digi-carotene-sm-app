import { useEffect, useRef } from "react";

import { AssistantAnswer } from "@/components/assistant/AssistantAnswer";
import { AssistantLogo } from "@/components/assistant/AssistantLogo";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { Button } from "@/components/ui/button";
import { STATUS_TEXT } from "@/constants/assistant/assistantChat";
import { getPlainAnswer } from "@/utils/assistant/answerBlocks";
import { hasReply } from "@/utils/assistant/assistantChat";

// What a screen reader hears: that Pulse is thinking, then the whole answer once, not every piece of it
function getSpokenText(chat) {
  if (chat.status !== "idle") return STATUS_TEXT.thinking;
  if (chat.error || chat.isStopped || !hasReply(chat)) return null;
  return getPlainAnswer(chat.messages.at(-1).text);
}

// The chat so far. The last question stands at the top, so its answer is read from its first line
export function AssistantMessages({ chat, onAskAgain, onNavigate }) {
  const lastQuestionRef = useRef(null);
  const { messages, status, error, isStopped } = chat;
  const isBusy = status !== "idle";
  const lastQuestion = messages.findLastIndex((message) => message.role === "user");
  const isWithoutAnswer = !isBusy && !error && (isStopped || !hasReply(chat));

  useEffect(() => {
    lastQuestionRef.current?.scrollIntoView({ block: "start" });
  }, [lastQuestion]);

  const showMessage = (message, index) =>
    message.role === "user" ? (
      <p key={message.id} className="ml-auto w-fit max-w-[85%] rounded-xl bg-primary px-3.5 py-2 whitespace-pre-wrap wrap-anywhere text-primary-foreground">
        <span className="sr-only">You asked: </span>
        {message.text}
      </p>
    ) : (
      <AssistantAnswer key={message.id} message={message} isNew={isBusy && index === messages.length - 1} onNavigate={onNavigate} />
    );

  return (
    <div className="space-y-section px-card">
      {messages.slice(0, lastQuestion).map(showMessage)}
      <div ref={lastQuestionRef} className="min-h-[100cqh] space-y-section py-card">
        {messages.slice(lastQuestion).map((message, index) => showMessage(message, lastQuestion + index))}
        {isBusy ? (
          <p className="flex items-center gap-2 text-muted-foreground">
            <AssistantLogo className="text-primary" active />
            {STATUS_TEXT[status]}
          </p>
        ) : null}
        {error ? <ErrorBanner message={error} onRetry={onAskAgain} /> : null}
        {isWithoutAnswer ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3 text-muted-foreground">
            {isStopped ? "You stopped this answer." : "This question has no answer yet."}
            <Button type="button" variant="outline" size="sm" onClick={onAskAgain}>
              Ask again
            </Button>
          </div>
        ) : null}
      </div>
      <p role="status" className="sr-only">
        {getSpokenText(chat)}
      </p>
    </div>
  );
}
