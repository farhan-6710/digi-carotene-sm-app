import { createElement, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocation, useParams, useSearchParams } from "react-router";

import { AssistantLogo } from "@/components/assistant/AssistantLogo";
import { READY_TOAST, WAITING_TOAST } from "@/constants/assistant/assistantChat";
import { GROWTH_AD_ACCOUNT_PARAM, GROWTH_ORGANIC_ACCOUNT_PARAM } from "@/constants/growth/shared/growthUrlParams";
import { useAssistantChat } from "@/hooks/assistant/useAssistantChat";
import { askAssistant } from "@/services/assistant/assistantService";
import {
  addQuestion,
  addStep,
  addText,
  EMPTY_CHAT,
  failReply,
  finishReply,
  hasReply,
  removeLastQuestion,
  stopReply,
  trimHistory,
} from "@/utils/assistant/assistantChat";
import { resolveAssistantChatScope } from "@/utils/assistant/assistantChatScope";
import { getAssistantTopic } from "@/utils/assistant/assistantTopic";
import { showToast } from "@/utils/shared/showToast";

// The chat about the open page, and what can be done with it: ask, ask the last question again, stop, start again. `isOpen` says whether the chat is on the screen
export function useAssistant(isOpen) {
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const { campaignId = "", adsetId = "", adId = "", postId = "" } = useParams();
  const chatScope = resolveAssistantChatScope({ searchParams, campaignId, adsetId, adId, postId });
  const { chat, getChat, changeChat } = useAssistantChat(chatScope);

  // An answer that comes while its chat is closed is announced, so the chat has to know
  useEffect(() => {
    changeChat(chatScope, () => ({ isOpen }));
    return () => changeChat(chatScope, () => ({ isOpen: false }));
  }, [changeChat, chatScope, isOpen]);

  function announceWhenClosed(scope) {
    const finished = getChat(scope);
    if (!finished || finished.isOpen) return;
    const icon = createElement(AssistantLogo, { className: "size-4 shrink-0 text-primary" });
    showToast("info", hasReply(finished) ? READY_TOAST : WAITING_TOAST, { icon });
  }

  // `scope` is the chat that asked. After a reset nothing of the old answer may come back
  const askMutation = useMutation({
    mutationFn: ({ scope, data, signal }) =>
      askAssistant(data, {
        signal,
        onLine: ({ text, contents }) =>
          changeChat(scope, (current) => (text ? addText(current, text) : addStep(current, contents))),
      }),
    onSuccess: (reply, { scope }) => {
      changeChat(scope, (current) => finishReply(current, reply));
      announceWhenClosed(scope);
    },
    onError: (error, { scope, signal }) => {
      if (signal.aborted) return;
      changeChat(scope, () => failReply(error));
      announceWhenClosed(scope);
    },
  });

  function ask(text) {
    const question = text.trim();
    const current = getChat(chatScope);
    if (!question || current.status !== "idle") return;

    const page = {
      current_path: pathname,
      ad_account_id: searchParams.get(GROWTH_AD_ACCOUNT_PARAM) ?? "",
      organic_account_id: searchParams.get(GROWTH_ORGANIC_ACCOUNT_PARAM) ?? "",
      campaign_id: campaignId,
      adset_id: adsetId,
      ad_id: adId,
      post_id: postId,
    };
    const data = { question, history: trimHistory(current.history), page };
    const stop = new AbortController();
    changeChat(chatScope, () => addQuestion(current, question, stop));
    askMutation.mutate({ scope: chatScope, data, signal: stop.signal });
  }

  // Ask the last question again, after an error or a stop
  function askAgain() {
    const question = getChat(chatScope).messages.findLast((message) => message.role === "user").text;
    changeChat(chatScope, removeLastQuestion);
    ask(question);
  }

  // Stop the answer that is on its way, on the server too
  function stop() {
    chat.stop?.abort();
    changeChat(chatScope, stopReply);
  }

  // Start a new chat. An answer that is on its way stops, on the server too
  function reset() {
    chat.stop?.abort();
    changeChat(chatScope, () => EMPTY_CHAT);
  }

  const topic = getAssistantTopic({ pathname, postId, campaignId, adsetId, adId });
  return { chat, topic, ask, askAgain, stop, reset };
}
