import { createElement } from "react";

import { AssistantMark } from "@/components/assistant/AssistantMark";
import {
  NO_ANSWER,
  READY_TOAST,
  WAITING_TOAST,
} from "@/constants/assistant/assistantChat";
import { trimHistory } from "@/utils/assistant/assistantHistory";
import { createReplyWriter } from "@/utils/assistant/assistantReplyWriter";
import { runAssistantSteps } from "@/services/assistant/assistantStepsService";
import { showToast } from "@/utils/shared/showToast";

function pulseToastIcon() {
  return createElement(AssistantMark, {
    className: "size-4 shrink-0 text-primary",
  });
}

/** Sends one question, streams the answer and runs tools; toasts when the chat is closed. */
export function useAssistantAsk({ state, user, basePath, getContext }) {
  const {
    setMessages,
    setStatus,
    setStreamingId,
    setError,
    setStatusDetail,
    history,
    messagesRef,
    statusRef,
    sheetOpenRef,
    notifyWhenReadyRef,
    persist,
  } = state;

  async function ask(question) {
    const trimmed = question.trim();
    if (!trimmed || statusRef.current !== "idle" || !user) return;

    setError(null);
    setStatusDetail(null);
    setStatus("thinking");
    statusRef.current = "thinking";

    const nextMessages = [
      ...messagesRef.current,
      { id: crypto.randomUUID(), role: "user", text: trimmed },
    ];
    setMessages(nextMessages);
    persist(nextMessages);

    if (!sheetOpenRef.current) notifyWhenReadyRef.current = true;

    const context = getContext();
    const turn = {
      contents: trimHistory([
        ...history.current,
        { role: "user", parts: [{ text: trimmed }] },
      ]),
    };
    const reply = createReplyWriter(state);

    try {
      const finished = await runAssistantSteps({
        turn,
        context,
        showText: reply.showText,
        onToolCalls: () => {
          reply.breakParagraph();
          setStatus("thinking");
          statusRef.current = "thinking";
        },
        userId: user.id,
        basePath,
      });
      if (finished) {
        history.current = turn.contents;
        if (!reply.hasText()) reply.showText(NO_ANSWER);
      } else {
        setError("That took too many steps. Try a more specific question.");
      }
    } catch (caught) {
      setError(
        (caught instanceof Error && caught.message) ||
          "The assistant is unavailable right now.",
      );
    } finally {
      history.current = turn.contents;
      persist(messagesRef.current);
      setStatus("idle");
      statusRef.current = "idle";
      setStreamingId(null);
      setStatusDetail(null);

      if (notifyWhenReadyRef.current && !sheetOpenRef.current) {
        notifyWhenReadyRef.current = false;
        showToast("info", reply.hasText() ? READY_TOAST : WAITING_TOAST, {
          icon: pulseToastIcon(),
        });
      }
    }
  }

  return ask;
}
