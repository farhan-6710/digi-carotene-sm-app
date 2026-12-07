import { useEffect, useRef, useState } from "react";

import type { LeadLogCallInput, LeadLogPrompt } from "@/features/crm/types/leadFlowTypes";
import type { LeadOutcome } from "@/features/crm/types/leadActionTypes";

/**
 * "Log this?" after Call / WhatsApp (shown when the user comes back to the tab, E6-S2)
 * and "Log the call that led to this?" after a stage move (E6-S4).
 */
export function useLeadLogCallPrompt(
  ownerId: string | null,
  logCall: (input: LeadLogCallInput) => Promise<boolean>,
) {
  const [prompt, setPrompt] = useState<LeadLogPrompt | null>(null);
  const armed = useRef<string | null>(null);

  useEffect(() => {
    const onReturn = () => {
      if (document.visibilityState !== "visible" || !armed.current) return;
      const channel = armed.current;
      armed.current = null;
      setPrompt({
        title: "Log this?",
        description: `You just opened ${channel}. Save it as a call with its outcome.`,
        callTitle: channel === "WhatsApp" ? "WhatsApp" : "Call",
      });
    };
    document.addEventListener("visibilitychange", onReturn);
    window.addEventListener("focus", onReturn);
    return () => {
      document.removeEventListener("visibilitychange", onReturn);
      window.removeEventListener("focus", onReturn);
    };
  }, []);

  return {
    prompt,
    armQuickAction: (channel: "Call" | "WhatsApp") => {
      armed.current = channel;
    },
    askAfterStageMove: () =>
      setPrompt({
        title: "Log the call that led to this?",
        description: "No call or meeting is logged on this lead yet.",
        callTitle: "Call",
      }),
    skip: () => setPrompt(null),
    log: async (outcome: LeadOutcome, note: string) => {
      const saved = await logCall({
        title: prompt?.callTitle ?? "Call",
        outcome,
        note: note.trim(),
        durationMinutes: 5,
        ownerId,
      });
      if (saved) setPrompt(null);
    },
  };
}
