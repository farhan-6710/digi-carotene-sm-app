export type LeadStage =
  | "new"
  | "attempting"
  | "contacted"
  | "nurture"
  | "qualified"
  | "meeting"
  | "proposal_sent"
  | "negotiation"
  | "won"
  | "lost"
  | "junk";

export type LeadScore = 1 | 2 | 3 | 4 | 5;

export type TeamMemberRef = { id: string; member_name: string };

/** Picklist values (source, industry, service, lost reason) are stable keys from `crm_picklists`. */
export type Lead = {
  id: string;
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  phone_e164: string | null;
  industry: string | null;
  lead_score: LeadScore | null;
  stage: LeadStage;
  owner_id: string | null;
  owner: TeamMemberRef | null;
  next_follow_up_at: string | null;
  lost_reason: string | null;
  lost_note: string | null;
  service_interest: string[];
  expected_value_monthly: number | null;
  city: string | null;
  source: string | null;
  campaign: string | null;
  tags: string[];
  address: string | null;
  first_contacted_at: string | null;
  converted_client_id: string | null;
  converted_at: string | null;
  converted_client: { id: string; client_name: string } | null;
  created_by: string | null;
  stage_changed_at: string;
  last_activity_at: string | null;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
};

/** Create/edit form payload. `ownerId: null` on create lets assignment rules pick. */
export type LeadInput = {
  name: string;
  company: string | null;
  phone: string | null;
  email: string | null;
  source: string | null;
  campaign: string | null;
  stage: LeadStage;
  ownerId: string | null;
  serviceInterest: string[];
  expectedValueMonthly: number | null;
  industry: string | null;
  city: string | null;
  leadScore: LeadScore | null;
  tags: string[];
  lostReason: string | null;
  lostNote: string | null;
};

export type LeadStageHistoryEntry = {
  id: string;
  lead_id: string;
  from_stage: LeadStage | null;
  to_stage: LeadStage;
  changed_by: string | null;
  changed_at: string;
  note: string | null;
  changer: TeamMemberRef | null;
};

export type AuditLogEntry = {
  id: string;
  entity_type: string;
  entity_id: string | null;
  field: string;
  old_value: string | null;
  new_value: string | null;
  actor_id: string | null;
  created_at: string;
  actor: TeamMemberRef | null;
};

export type CrmPicklistType = "source" | "industry" | "service" | "city" | "lost_reason";

export type CrmPicklistItem = {
  id: string;
  type: CrmPicklistType;
  key: string;
  label: string;
  sort_order: number;
  active: boolean;
};

export type StageConfigItem = { key: LeadStage; label: string; visible: boolean };

export type CrmSettings = {
  stage_config: StageConfigItem[];
  fallback_owner_id: string | null;
  follow_up_offset_days: number;
  no_answer_nudge_attempts: number;
};

export type AssignmentRuleConditions = {
  sources?: string[];
  campaign?: string;
  cities?: string[];
  services?: string[];
};

export type AssignmentRule = {
  id: string;
  name: string;
  conditions: AssignmentRuleConditions;
  strategy: "round_robin" | "fixed";
  member_ids: string[];
  active: boolean;
  priority: number;
};

export type CrmSavedView = { id: string; name: string; query: string };

export type LeadsViewMode = "list" | "board";

export type CrmUserPreferences = {
  lead_columns: string[];
  leads_view: LeadsViewMode;
  follow_up_reminders: boolean;
  overdue_digest: boolean;
  new_lead_assigned: boolean;
  email_reminders: boolean;
};

export type LeadDuplicate = {
  kind: "lead" | "client";
  id: string;
  name: string;
  stage: LeadStage | null;
  owner_name: string | null;
};

export type LeadBulkAction = "stage" | "owner" | "tag" | "delete" | "restore";

export type LeadOutcome =
  | "connected"
  | "no_answer"
  | "busy_call_back"
  | "wrong_number"
  | "not_interested";

export type ConvertProjectType = "social" | "ads" | "website";

export type ConvertLeadInput = {
  leadId: string;
  existingClientId: string | null;
  client: {
    client_name: string;
    primary_contact_name: string | null;
    mobile_number: string | null;
    email: string | null;
    website_name: string | null;
    services: string[];
    retainer_monthly: number | null;
    account_owner_id: string | null;
  };
  project: { type: ConvertProjectType; project_name: string; manager_id: string } | null;
};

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

export type LeadFollowUpStatus = "pending" | "didnt_respond" | "done";

export type LeadFollowUp = {
  id: string;
  lead_id: string;
  follow_up_date: string;
  follow_up_time: string;
  status: LeadFollowUpStatus;
  note: string | null;
  due_at: string | null;
  outcome: LeadOutcome | null;
  owner_id: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type CreateLeadFollowUpInput = {
  followUpDate: string;
  followUpTime: string;
  status: LeadFollowUpStatus;
  note?: string | null;
  outcome?: LeadOutcome | null;
};

export type UpdateLeadFollowUpInput = Partial<CreateLeadFollowUpInput>;

/* ---- Leads list / board (LEADS-LIST) ---- */

export type LeadDatePreset = "all" | "today" | "this_week" | "this_month" | "last_30_days";
export type LeadFollowUpFilter = "all" | "overdue" | "today" | "upcoming" | "none";
export type LeadSortKey = "created" | "next_follow_up" | "last_activity" | "stage" | "expected_value";
export type LeadSortDir = "asc" | "desc";

/** Everything the list/board filter bar holds; mirrored 1:1 in the URL query. */
export type LeadListFilters = {
  q: string;
  stages: LeadStage[];
  /** Team member ids; the token "me" means the viewer. */
  owners: string[];
  sources: string[];
  industries: string[];
  services: string[];
  created: LeadDatePreset;
  /** Stage changed within (used by "Won this month"). */
  moved: LeadDatePreset;
  followUp: LeadFollowUpFilter;
  sort: LeadSortKey;
  dir: LeadSortDir;
};

export type LeadColumnId =
  | "name"
  | "company"
  | "phone"
  | "email"
  | "stage"
  | "owner"
  | "next_follow_up"
  | "last_activity"
  | "source"
  | "industry"
  | "score"
  | "created";

export type LeadSystemView = { id: string; name: string; query: string };

export type LeadImportField =
  | "name"
  | "phone"
  | "email"
  | "company"
  | "city"
  | "source"
  | "campaign"
  | "industry"
  | "service";

/** Import field → index of the file column it reads from (null = not mapped). */
export type LeadImportMapping = Record<LeadImportField, number | null>;

export type LeadImportDuplicateMode = "skip" | "update" | "create";

/** Columns written to `leads` for one imported row (owner left empty for assignment rules). */
export type LeadImportColumns = {
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  phone_e164: string | null;
  city: string | null;
  source: string | null;
  campaign: string | null;
  industry: string | null;
  service_interest: string[];
  stage: LeadStage;
};

export type LeadImportRow = {
  rowNumber: number;
  raw: string[];
  columns: LeadImportColumns;
  errors: string[];
  /** Existing lead with the same phone/email, or "file" for an earlier row in this file. */
  duplicateOf: string | null;
};

export type LeadImportFailure = { rowNumber: number; raw: string[]; error: string };

export type LeadImportSummary = {
  created: number;
  updated: number;
  skipped: number;
  failed: LeadImportFailure[];
};

/* ---- Lead detail, timeline, My Day (LEAD-DETAIL) ---- */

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

export type FollowUpQuickPick = "tomorrow" | "in_3_days" | "next_monday" | "custom";

/** IST calendar date ("yyyy-MM-dd") + "h:mm AM" time, as stored on follow-ups. */
export type IstDateTime = { date: string; time: string };

export type MyDayLeadRef = {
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
  | "service_interest"
  | "owner_id";

export type LeadConvertFormValues = {
  clientName: string;
  primaryContact: string;
  mobile: string;
  email: string;
  website: string;
  services: string[];
  retainer: string;
  accountOwnerId: string;
  contractStart: string;
  renewalDate: string;
  createProject: boolean;
  projectType: ConvertProjectType;
  projectName: string;
  projectManagerId: string;
  invitePortal: boolean;
};

export type ClientMatch = { id: string; client_name: string };

/** Create/Edit Lead form state (strings while typing; converted by `toLeadInput`). */
export type LeadFormValues = {
  name: string;
  company: string;
  phoneCountry: import("libphonenumber-js").CountryCode;
  phone: string;
  email: string;
  source: string;
  campaign: string;
  stage: LeadStage;
  ownerId: string;
  followUp: IstDateTime | null;
  serviceInterest: string[];
  expectedValue: string;
  industry: string;
  city: string;
  leadScore: LeadScore | null;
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

export type LeadCloseStep = "outcome" | "nudge" | "lost" | "next";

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
