import type {
  LeadAttachmentFormValues,
  LeadCallFormValues,
  LeadMeetingFormValues,
  LeadTaskFormValues,
} from "@/features/crm/types/activityFormTypes";

export const EMPTY_LEAD_TASK_FORM: LeadTaskFormValues = {
  title: "",
  description: "",
  priority: "medium",
  status: "pending",
  eta: null,
};

export const EMPTY_LEAD_MEETING_FORM: LeadMeetingFormValues = {
  title: "",
  description: "",
  status: "pending",
  from: null,
  to: null,
  venue: "online",
};

export const EMPTY_LEAD_CALL_FORM: LeadCallFormValues = {
  title: "",
  description: "",
  status: "pending",
  start: null,
  durationMinutes: "30",
};

export const EMPTY_LEAD_ATTACHMENT_FORM: LeadAttachmentFormValues = {
  url: "",
  label: "",
};
