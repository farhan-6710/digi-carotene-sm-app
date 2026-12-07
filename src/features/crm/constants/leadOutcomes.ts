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

export const REMINDER_OPTIONS: { value: number | null; label: string }[] = [
  { value: null, label: "No reminder" },
  { value: 15, label: "15 min before" },
  { value: 60, label: "1 hour before" },
  { value: 1440, label: "1 day before" },
];

/** IST business hours used by follow-up quick picks (NFR "Time zone"). */
export const BUSINESS_TIMEZONE = "Asia/Kolkata";
export const BUSINESS_DAY_START_HOUR = 10;
export const BUSINESS_DAY_END_HOUR = 19;
export const DEFAULT_FOLLOW_UP_HOUR = 11;
export const DEFAULT_NO_ANSWER_NUDGE = 3;
