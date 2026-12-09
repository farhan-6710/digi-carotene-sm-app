import type { CountryCode } from "libphonenumber-js";
import type { AuditLogEntry, Lead, LeadDealType, LeadStage, LeadStageHistoryEntry } from "@/features/crm/types/types";
import type { ConvertProjectType, LeadOutcome } from "@/features/crm/types/leadActionTypes";
import type { LeadAttachment, LeadCall, LeadMeeting, LeadNote, LeadTask } from "@/features/crm/types/activityTypes";
import type { LeadFollowUp } from "@/features/crm/types/followUpTypes";
import type { IstDateTime, LeadActivityKind } from "@/features/crm/types/timelineTypes";

export type LeadMergeField =
  | "name"
  | "company"
  | "email"
  | "phone"
  | "source"
  | "campaign"
  | "industry"
  | "city"
  | "expected_value_monthly"
  | "website"
  | "service_interest"
  | "owner_id";

export type LeadConvertFormValues = {
  name: string;
  email: string;
  retainer: string;
  ownerId: string;
  makeProject: boolean;
  projectType: ConvertProjectType;
  managerId: string;
  invite: boolean;
};

export type LeadConvertFieldChange = <K extends keyof LeadConvertFormValues>(
  field: K,
  value: LeadConvertFormValues[K],
) => void;

export type ClientMatch = { id: string; client_name: string };

/** Create/Edit Lead form state (strings while typing; converted by `toLeadInput`). */
export type LeadFormValues = {
  name: string;
  company: string;
  phoneCountry: CountryCode;
  phone: string;
  email: string;
  website: string;
  source: string;
  campaign: string;
  stage: LeadStage;
  ownerId: string;
  followUp: IstDateTime | null;
  serviceInterest: string[];
  expectedValue: string;
  dealType: LeadDealType;
  industry: string;
  city: string;
  tags: string[];
  firstNote: string;
  lostReason: string;
  lostNote: string;
};

export type LeadFormField = keyof LeadFormValues;

export type LeadDetail = {
  lead: Lead | null;
  notes: LeadNote[];
  attachments: LeadAttachment[];
  followUps: LeadFollowUp[];
  tasks: LeadTask[];
  meetings: LeadMeeting[];
  calls: LeadCall[];
  stageHistory: LeadStageHistoryEntry[];
  audit: AuditLogEntry[];
};

/** Lookups the timeline / history need to turn keys and ids into labels. */
export type CrmLabelHelpers = {
  stageLabel: (stage: LeadStage) => string;
  memberName: (id: string | null | undefined) => string;
};

/** Something being closed with an outcome (activity or follow-up). */
export type LeadCloseTarget = {
  kind: LeadActivityKind | "follow_up";
  id: string;
  leadId: string;
  leadStage: LeadStage;
  label: string;
};

export type LeadCloseStep = "outcome" | "nudge" | "lost";

export type LeadNudgeKind = "not_interested" | "no_answer";

/** A call that already happened, logged with its outcome. */
export type LeadLogCallInput = {
  title: string;
  outcome: LeadOutcome;
  note: string;
  durationMinutes: number;
  ownerId: string | null;
};

export type LeadImportStep = "upload" | "map" | "preview" | "importing" | "summary";

export type LeadLogPrompt = { title: string; description: string; callTitle: string };
