import type { LeadActivityPriority, LeadActivityStatus, LeadMeetingVenue } from "@/features/crm/types/activityTypes";
import type { PostDateTimeValue } from "@/features/posts-management/types/types";

export type LeadTaskFormValues = {
  title: string;
  description: string;
  priority: LeadActivityPriority;
  status: LeadActivityStatus;
  eta: PostDateTimeValue | null;
};

export type LeadMeetingFormValues = {
  title: string;
  description: string;
  status: LeadActivityStatus;
  from: PostDateTimeValue | null;
  to: PostDateTimeValue | null;
  venue: LeadMeetingVenue;
};

export type LeadCallFormValues = {
  title: string;
  description: string;
  status: LeadActivityStatus;
  start: PostDateTimeValue | null;
  durationMinutes: string;
};

export type LeadAttachmentFormValues = {
  url: string;
  label: string;
};
