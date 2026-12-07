import type { LeadOutcome } from "@/features/crm/types/leadActionTypes";
import type { TeamMemberRef } from "@/features/crm/types/types";

export type LeadNote = {
  id: string;
  lead_id: string;
  body: string;
  author_id: string | null;
  author: TeamMemberRef | null;
  created_at: string;
  updated_at: string;
};

export type LeadAttachment = {
  id: string;
  lead_id: string;
  url: string;
  label: string | null;
  created_at: string;
  updated_at: string;
};

export type LeadActivityStatus = "pending" | "in_progress" | "completed";

export type LeadActivityPriority = "low" | "medium" | "high";

export type LeadMeetingVenue = "client_location" | "in_office" | "online";

export type CrmSheetActivityKind = "task" | "meeting" | "call";

export type CrmSheetActivity = {
  id: string;
  kind: CrmSheetActivityKind;
  title: string;
  leadId: string;
  leadName: string;
  status: LeadActivityStatus;
  meta: string;
};

export type LeadTask = {
  id: string;
  lead_id: string;
  title: string;
  description: string | null;
  priority: LeadActivityPriority;
  status: LeadActivityStatus;
  eta_date: string;
  eta_time: string;
  owner_id: string | null;
  created_by: string | null;
  reminder_minutes: number | null;
  outcome: LeadOutcome | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type LeadMeeting = {
  id: string;
  lead_id: string;
  title: string;
  description: string | null;
  status: LeadActivityStatus;
  from_date: string;
  from_time: string;
  to_date: string;
  to_time: string;
  venue: LeadMeetingVenue;
  owner_id: string | null;
  created_by: string | null;
  attendee_ids: string[];
  reminder_minutes: number | null;
  meeting_link: string | null;
  outcome: LeadOutcome | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type LeadCall = {
  id: string;
  lead_id: string;
  title: string;
  description: string | null;
  status: LeadActivityStatus;
  start_date: string;
  start_time: string;
  duration_minutes: number;
  owner_id: string | null;
  created_by: string | null;
  reminder_minutes: number | null;
  outcome: LeadOutcome | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};
