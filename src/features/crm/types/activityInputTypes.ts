import type { LeadOutcome } from "@/features/crm/types/leadActionTypes";
import type { LeadActivityPriority, LeadActivityStatus, LeadMeetingVenue } from "@/features/crm/types/activityTypes";

export type CreateLeadAttachmentInput = {
  url: string;
  label?: string | null;
};

export type CreateLeadTaskInput = {
  title: string;
  description?: string | null;
  priority: LeadActivityPriority;
  status: LeadActivityStatus;
  etaDate: string;
  etaTime: string;
  ownerId?: string | null;
  reminderMinutes?: number | null;
  outcome?: LeadOutcome | null;
};

export type UpdateLeadTaskInput = Partial<CreateLeadTaskInput>;

export type CreateLeadMeetingInput = {
  title: string;
  description?: string | null;
  status: LeadActivityStatus;
  fromDate: string;
  fromTime: string;
  toDate: string;
  toTime: string;
  venue: LeadMeetingVenue;
  ownerId?: string | null;
  attendeeIds?: string[];
  reminderMinutes?: number | null;
  meetingLink?: string | null;
  outcome?: LeadOutcome | null;
};

export type UpdateLeadMeetingInput = Partial<CreateLeadMeetingInput>;

export type CreateLeadCallInput = {
  title: string;
  description?: string | null;
  status: LeadActivityStatus;
  startDate: string;
  startTime: string;
  durationMinutes: number;
  ownerId?: string | null;
  reminderMinutes?: number | null;
  outcome?: LeadOutcome | null;
};

export type UpdateLeadCallInput = Partial<CreateLeadCallInput>;
