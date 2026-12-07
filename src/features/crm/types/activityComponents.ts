import type { CreateLeadAttachmentInput, CreateLeadCallInput, CreateLeadMeetingInput, CreateLeadTaskInput } from "@/features/crm/types/activityInputTypes";
import type { CreateLeadFollowUpInput, LeadFollowUp, LeadFollowUpStatus } from "@/features/crm/types/followUpTypes";
import type { CrmSheetActivity, LeadAttachment, LeadCall, LeadMeeting, LeadNote, LeadTask } from "@/features/crm/types/activityTypes";
import type { LeadFollowUpFormValues } from "@/features/crm/utils/leadFollowUpFormUtils";

export type LeadFollowUpStatusSelectProps = {
  value: LeadFollowUpStatus;
  onChange: (status: LeadFollowUpStatus) => void;
  disabled?: boolean;
};

export type LeadFollowUpBadgeProps = {
  kind: "overdue" | "upcoming" | LeadFollowUpStatus;
};

export type LeadFollowUpDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditing: boolean;
  isSaving?: boolean;
  values: LeadFollowUpFormValues;
  onFieldChange: <K extends keyof LeadFollowUpFormValues>(
    field: K,
    value: LeadFollowUpFormValues[K],
  ) => void;
  onSave: () => void;
  onDelete?: () => void | Promise<void>;
};

export type LeadFollowUpsSectionProps = {
  followUps: LeadFollowUp[];
  canEdit: boolean;
  isSaving?: boolean;
  onSave: (
    followUpId: string | null,
    input: CreateLeadFollowUpInput,
  ) => Promise<void>;
  onDelete: (followUpId: string) => Promise<void>;
};

export type LeadNotesSectionProps = {
  notes: LeadNote[];
  canEdit: boolean;
  isSaving?: boolean;
  onAdd: (body: string) => Promise<void>;
  onSave: (
    note: LeadNote,
    body: string,
  ) => Promise<void>;
  onDelete: (noteId: string) => Promise<void>;
};

export type LeadAttachmentsSectionProps = {
  attachments: LeadAttachment[];
  canEdit: boolean;
  isSaving?: boolean;
  onAdd: (
    input: CreateLeadAttachmentInput,
  ) => Promise<void>;
  onDelete: (attachmentId: string) => Promise<void>;
};

export type LeadActivitiesSectionProps = {
  tasks: LeadTask[];
  meetings: LeadMeeting[];
  calls: LeadCall[];
  canEdit: boolean;
  isSaving?: boolean;
  showAddNew?: boolean;
  onSaveTask: (
    taskId: string | null,
    input: CreateLeadTaskInput,
  ) => Promise<void>;
  onDeleteTask: (taskId: string) => Promise<void>;
  onSaveMeeting: (
    meetingId: string | null,
    input: CreateLeadMeetingInput,
  ) => Promise<void>;
  onDeleteMeeting: (meetingId: string) => Promise<void>;
  onSaveCall: (
    callId: string | null,
    input: CreateLeadCallInput,
  ) => Promise<void>;
  onDeleteCall: (callId: string) => Promise<void>;
};

export type CrmActivitiesSheetListProps = {
  onNavigate: () => void;
};

export type CrmActivitySheetGroupProps = {
  label: string;
  count: number;
  expanded: boolean;
  onToggle: () => void;
  items: CrmSheetActivity[];
  emptyMessage: string;
  onNavigate: () => void;
};

export type CrmActivitySheetRowProps = {
  activity: CrmSheetActivity;
  onNavigate: () => void;
};
