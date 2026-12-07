import { useEffect, useRef, useState } from "react";

import type { AssistantStatus } from "@/features/growth-and-analytics/assistant/types/components";
import {
  clearAssistantSession,
  loadAssistantSession,
  saveAssistantSession,
} from "@/features/growth-and-analytics/assistant/utils/assistantSessionStorage";
import type { AssistantContent, AssistantMessage } from "@/shared/types/assistant";

/**
 * Chat state for one scope (campaign, ad set, post…): messages, status, history and
 * the refs the streaming loop reads. Switching scope loads that scope's saved chat.
 */
export function useAssistantState(chatScope: string) {
  const [messages, setMessages] = useState<AssistantMessage[]>(() =>
    loadAssistantSession(chatScope).messages,
  );
  const [status, setStatus] = useState<AssistantStatus>("idle");
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusDetail, setStatusDetail] = useState<string | null>(null);

  const history = useRef<AssistantContent[]>(
    loadAssistantSession(chatScope).history,
  );
  const scopeRef = useRef(chatScope);
  const messagesRef = useRef(messages);
  const statusRef = useRef(status);
  const sheetOpenRef = useRef(false);
  const notifyWhenReadyRef = useRef(false);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    if (scopeRef.current === chatScope) return;
    scopeRef.current = chatScope;
    const next = loadAssistantSession(chatScope);
    history.current = next.history;
    messagesRef.current = next.messages;
    setMessages(next.messages);
    setError(null);
    setStreamingId(null);
    setStatusDetail(null);
    setStatus("idle");
    statusRef.current = "idle";
  }, [chatScope]);

  function persist(nextMessages: AssistantMessage[] = messagesRef.current) {
    messagesRef.current = nextMessages;
    saveAssistantSession(scopeRef.current, {
      messages: nextMessages,
      history: history.current,
    });
  }

  function setSheetOpen(open: boolean) {
    sheetOpenRef.current = open;
    if (open) {
      notifyWhenReadyRef.current = false;
      return;
    }
    if (statusRef.current !== "idle") {
      notifyWhenReadyRef.current = true;
    }
  }

  function reset() {
    history.current = [];
    notifyWhenReadyRef.current = false;
    clearAssistantSession(scopeRef.current);
    messagesRef.current = [];
    setMessages([]);
    setError(null);
    setStatusDetail(null);
  }

  return {
    messages,
    setMessages,
    status,
    setStatus,
    streamingId,
    setStreamingId,
    error,
    setError,
    statusDetail,
    setStatusDetail,
    history,
    messagesRef,
    statusRef,
    sheetOpenRef,
    notifyWhenReadyRef,
    persist,
    setSheetOpen,
    reset,
  };
}
