import { useState } from "react";
import { Send, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ASSISTANT_MAX_QUESTION_LENGTH, ASSISTANT_NAME } from "@/constants/assistant/assistantChat";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { cn } from "@/lib/utils";

// The box to write a question, with Send, which is Stop while an answer comes. Enter sends, Shift+Enter adds a line
export function AssistantComposer({ inputRef, about, isBusy, onSend, onStop }) {
  const [question, setQuestion] = useState("");

  function send() {
    if (isBusy || !question.trim()) return;
    onSend(question);
    setQuestion("");
  }

  function onKeyDown(event) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    send();
  }

  return (
    <div className="shrink-0 space-y-2 border-t px-card py-3">
      <div className="flex items-end gap-1.5">
        <textarea
          ref={inputRef}
          rows={1}
          value={question}
          maxLength={ASSISTANT_MAX_QUESTION_LENGTH}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={onKeyDown}
          aria-label={`Ask ${ASSISTANT_NAME} about ${about}`}
          placeholder="Write your question…"
          className={cn(formFieldClassName, "mt-0 field-sizing-content max-h-40 min-h-9 min-w-0 flex-1 resize-none")}
        />
        <Button
          type="button"
          size="icon"
          variant={isBusy ? "outline" : "primary"}
          disabled={!isBusy && !question.trim()}
          title={isBusy ? "Stop" : "Send (Enter)"}
          aria-label={isBusy ? "Stop the answer" : "Send"}
          onClick={isBusy ? onStop : send}
        >
          {isBusy ? <Square className="fill-current" aria-hidden="true" /> : <Send aria-hidden="true" />}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        {ASSISTANT_NAME} only reads numbers, it changes nothing. It can be wrong, so check before you decide.
      </p>
    </div>
  );
}
