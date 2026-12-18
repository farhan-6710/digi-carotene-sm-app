import type { LeadFollowUp } from "@/features/crm/types/followUpTypes";
import type { LeadMeeting, LeadNote } from "@/features/crm/types/activityTypes";
import type { LeadStage } from "@/features/crm/types/types";

export type LeadTimelineFilter = "all" | "notes" | "activities" | "system";

export type LeadTimelineKind =
  | "note"
  | "call"
  | "meeting"
  | "task"
  | "follow_up"
  | "attachment"
  | "stage"
  | "audit";

export type LeadTimelineEntry = {
  id: string;
  /** Row id in its own table (note / activity / follow-up id). */
  refId: string;
  kind: LeadTimelineKind;
  group: Exclude<LeadTimelineFilter, "all">;
  /** UTC ISO instant used for ordering. */
  at: string;
  authorId: string | null;
  title: string;
  detail: string | null;
  /** Open call/meeting/task/follow-up that can still be closed. */
  isOpen: boolean;
  note?: LeadNote;
  followUp?: LeadFollowUp;
  url?: string;
};

export type LeadComposerTab = "note" | "call" | "meeting" | "task";

export type LeadActivityKind = "call" | "meeting" | "task";

export type FollowUpQuickPick = "tomorrow" | "in_3_days" | "next_monday";

/** IST calendar date ("yyyy-MM-dd") + "h:mm AM" time, as stored on follow-ups. */
export type IstDateTime = { date: string; time: string };

/** A follow-up as typed in a form: when, plus its optional note ("" = none). */
export type FollowUpDraft = IstDateTime & { note: string };

type MyDayLeadRef = {
  id: string;
  name: string;
  phone_e164: string | null;
  stage: LeadStage;
  deleted_at: string | null;
};

export type MyDayFollowUp = LeadFollowUp & { lead: MyDayLeadRef | null };

export type MyDayMeeting = LeadMeeting & { lead: MyDayLeadRef | null };

export type MyDayNewLead = MyDayLeadRef & { created_at: string; owner_id: string | null };

export type MyDayData = {
  overdue: MyDayFollowUp[];
  dueToday: MyDayFollowUp[];
  newLeads: MyDayNewLead[];
  meetings: MyDayMeeting[];
};

/** One timeline row, or a run of back-to-back system rows folded together. */
export type LeadTimelineBlock =
  | { type: "entry"; entry: LeadTimelineEntry }
  | { type: "system"; id: string; entries: LeadTimelineEntry[] };

export type LeadTimelineDay = { key: string; label: string; blocks: LeadTimelineBlock[] };
