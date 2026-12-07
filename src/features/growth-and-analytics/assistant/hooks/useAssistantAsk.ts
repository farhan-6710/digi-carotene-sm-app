import { createElement } from "react";

import { AssistantMark } from "@/features/growth-and-analytics/assistant/components/AssistantMark";
import {
  NO_ANSWER,
  READY_TOAST,
  WAITING_TOAST,
} from "@/features/growth-and-analytics/assistant/constants/assistantChat";
import type { AssistantAskOptions } from "@/features/growth-and-analytics/assistant/types/tools";
import { trimHistory } from "@/features/growth-and-analytics/assistant/utils/assistantHistory";
import { createReplyWriter } from "@/features/growth-and-analytics/assistant/utils/assistantReplyWriter";
import { runAssistantSteps } from "@/features/growth-and-analytics/assistant/utils/assistantSteps";
import type { AssistantMessage } from "@/shared/types/assistant";
import { showToast } from "@/shared/utils/showToast";

function pulseToastIcon() {
  return createElement(AssistantMark, {
    className: "size-4 shrink-0 text-primary",
  });
}

/** Sends one question, streams the answer and runs tools; toasts when the chat is closed. */
export function useAssistantAsk({ state, user, basePath, getContext }: AssistantAskOptions) {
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

  async function ask(question: string) {
    const trimmed = question.trim();
    if (!trimmed || statusRef.current !== "idle" || !user) return;

    setError(null);
    setStatusDetail(null);
    setStatus("thinking");
    statusRef.current = "thinking";

    const nextMessages: AssistantMessage[] = [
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
        { role: "user" as const, parts: [{ text: trimmed }] },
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
