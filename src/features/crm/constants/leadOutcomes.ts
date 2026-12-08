import type { LeadOutcome } from "@/features/crm/types/leadActionTypes";

export const LEAD_OUTCOMES: LeadOutcome[] = [
  "connected",
  "no_answer",
  "busy_call_back",
  "wrong_number",
  "not_interested",
];

export const LEAD_OUTCOME_LABELS: Record<LeadOutcome, string> = {
  connected: "Connected",
  no_answer: "No answer",
  busy_call_back: "Busy / Call back",
  wrong_number: "Wrong number",
  not_interested: "Not interested",
};

/** IST business hours used by follow-up quick picks (NFR "Time zone"). */
export const BUSINESS_TIMEZONE = "Asia/Kolkata";
export const DEFAULT_NO_ANSWER_NUDGE = 3;
