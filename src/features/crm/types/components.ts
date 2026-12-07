import type {
  CreateLeadAttachmentInput,
  CreateLeadCallInput,
  CreateLeadFollowUpInput,
  CreateLeadMeetingInput,
  CreateLeadTaskInput,
  CrmSavedView,
  CrmSheetActivity,
  IstDateTime,
  Lead,
  LeadAttachment,
  LeadCall,
  LeadColumnId,
  LeadDuplicate,
  LeadFollowUp,
  LeadFollowUpStatus,
  LeadFormField,
  LeadFormValues,
  LeadImportDuplicateMode,
  LeadImportField,
  LeadImportMapping,
  LeadImportRow,
  LeadImportSummary,
  LeadListFilters,
  LeadLogCallInput,
  LeadLogPrompt,
  LeadMeeting,
  LeadNote,
  LeadNudgeKind,
  LeadOutcome,
  LeadStage,
  LeadTask,
  LeadTimelineEntry,
  LeadsViewMode,
  StageConfigItem,
} from "@/features/crm/types/types";
import type { LeadFollowUpFormValues } from "@/features/crm/utils/leadFollowUpFormUtils";
import type { CSSProperties, ReactNode } from "react";
import type { CountryCode } from "libphonenumber-js";
import type { useLeadCloseFlow } from "@/features/crm/hooks/useLeadCloseFlow";
import type { useLeadComposer } from "@/features/crm/hooks/useLeadComposer";
import type { useLeadTimelineActions } from "@/features/crm/hooks/useLeadTimelineActions";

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

export type LeadDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditing: boolean;
  isSaving?: boolean;
  values: LeadFormValues;
  onFieldChange: <K extends LeadFormField>(
    field: K,
    value: LeadFormValues[K],
  ) => void;
  onSave: () => void | Promise<void>;
  ownerOptions: { value: string; label: string }[];
  canChangeOwner: boolean;
  duplicates: LeadDuplicate[];
  onContactBlur: () => void;
};

export type LeadDialogFieldsProps = Pick<
  LeadDialogProps,
  "values" | "onFieldChange" | "ownerOptions" | "canChangeOwner" | "duplicates" | "onContactBlur" | "isEditing"
> & { disabled?: boolean };

export type LeadProfileCardProps = {
  lead: Lead;
};

export type LeadAddressCardProps = {
  address: string | null;
  canEdit: boolean;
  isSaving?: boolean;
  onSave: (address: string) => Promise<void>;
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

/** Values asked for before a stage move (lost reason, expected value). */
export type LeadStageChangeExtras = {
  lostReason: string | null;
  lostNote: string | null;
  expectedValueMonthly: number | null;
};

export type LeadStageChangeDialogProps = {
  open: boolean;
  /** Target stage; null keeps the dialog closed. */
  stage: LeadStage | null;
  /** How many leads move (bulk). 1 for a single lead. */
  count: number;
  askLostReason: boolean;
  askExpectedValue: boolean;
  isSaving?: boolean;
  onCancel: () => void;
  onConfirm: (extras: LeadStageChangeExtras) => void | Promise<void>;
};

export type LeadStageBadgeProps = {
  stage: LeadStage;
  className?: string;
};

/* ---- Leads list / board (LEADS-LIST) ---- */

export type LeadOption = { value: string; label: string };

export type LeadsViewToggleProps = {
  view: LeadsViewMode;
  onChange: (view: LeadsViewMode) => void;
};

export type LeadFilterMenuProps = {
  label: string;
  options: LeadOption[];
  value: string[];
  onChange: (value: string[]) => void;
};

export type LeadsFilterBarProps = {
  filters: LeadListFilters;
  onChange: (patch: Partial<LeadListFilters>) => void;
  onClear: () => void;
  ownerOptions: LeadOption[];
  activeCount: number;
  /** Saved views + column chooser, shown at the end of the bar. */
  trailing?: ReactNode;
};

export type LeadSavedViewsMenuProps = {
  views: CrmSavedView[];
  isSaving: boolean;
  onApply: (query: string) => void;
  onSave: (name: string) => Promise<boolean>;
  onDelete: (view: CrmSavedView) => Promise<boolean>;
};

export type LeadColumnsChooserProps = {
  columns: LeadColumnId[];
  onChange: (columns: LeadColumnId[]) => void;
};

export type LeadsListViewProps = {
  leads: Lead[];
  totalCount: number;
  columns: LeadColumnId[];
  isLoading: boolean;
  emptyMessage: string;
  selectable: boolean;
  selectedIds: Set<string>;
  allRenderedSelected: boolean;
  onToggle: (leadId: string) => void;
  onToggleRendered: () => void;
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  showPagination: boolean;
  canEditLead: (lead: Lead) => boolean;
  onEditLead: (lead: Lead) => void;
  showDeleted: boolean;
};

export type LeadsTableRowProps = {
  lead: Lead;
  columns: LeadColumnId[];
  gridStyle: CSSProperties;
  selectable: boolean;
  selected: boolean;
  onToggle: (leadId: string) => void;
  canEdit: boolean;
  onEdit: (lead: Lead) => void;
  showDeleted: boolean;
};

export type LeadCardProps = {
  lead: Lead;
  selectable?: boolean;
  selected?: boolean;
  onToggle?: (leadId: string) => void;
  /** Board: HTML5 drag source. */
  draggable?: boolean;
  onDragStart?: (leadId: string) => void;
  onDragEnd?: () => void;
  showDeleted?: boolean;
  /** List cards show the stage; board columns already do. */
  showStage?: boolean;
  /** Mobile board: change stage without drag. */
  stageOptions?: StageConfigItem[];
  onStageChange?: (stage: LeadStage) => void;
};

export type LeadsBulkBarProps = {
  count: number;
  matchingCount: number;
  allRenderedSelected: boolean;
  allMatchingSelected: boolean;
  onSelectAllMatching: () => void;
  onClear: () => void;
  ownerOptions: LeadOption[];
  canReassign: boolean;
  canDelete: boolean;
  canExport: boolean;
  showDeleted: boolean;
  isWorking: boolean;
  onStage: (stage: LeadStage) => void;
  onAssign: (ownerId: string) => void;
  onTag: () => void;
  onExport: () => void;
  onDelete: () => void;
  onRestore: () => void;
};

export type LeadTagDialogProps = {
  open: boolean;
  count: number;
  isSaving: boolean;
  onCancel: () => void;
  onConfirm: (tag: string) => void;
};

export type LeadsBoardProps = {
  leads: Lead[];
  isLoading: boolean;
  showClosed: boolean;
  onShowClosedChange: (on: boolean) => void;
  canDrag: (lead: Lead) => boolean;
  onMove: (leadId: string, stage: LeadStage) => void;
};

export type LeadBoardColumnProps = {
  stage: StageConfigItem;
  leads: Lead[];
  canDrag: (lead: Lead) => boolean;
  draggingId: string | null;
  onDragStart: (leadId: string) => void;
  onDragEnd: () => void;
  onDropLead: (leadId: string, stage: LeadStage) => void;
  /** Mobile shows one column full width. */
  fullWidth?: boolean;
  /** Mobile: per-card stage picker (drag is off). */
  stageOptions?: StageConfigItem[];
  onStageChange?: (leadId: string, stage: LeadStage) => void;
};

export type LeadImportDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingLeads: Lead[];
  onImported: () => void | Promise<void>;
};

export type LeadImportMappingStepProps = {
  headers: string[];
  mapping: LeadImportMapping;
  onChange: (field: LeadImportField, index: number | null) => void;
};

export type LeadImportPreviewStepProps = {
  rows: LeadImportRow[];
  duplicateMode: LeadImportDuplicateMode;
  onDuplicateModeChange: (mode: LeadImportDuplicateMode) => void;
};

export type LeadImportSummaryStepProps = {
  summary: LeadImportSummary;
  onDownloadFailed: () => void;
};

export type WonLeadsTableProps = {
  leads: Lead[];
  isLoading: boolean;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
};

export type WonLeadRowProps = {
  lead: Lead;
};

/* ---- Lead form & detail (LEAD-DETAIL) ---- */

export type LeadPhoneInputProps = {
  id?: string;
  country: CountryCode;
  phone: string;
  onCountryChange: (country: CountryCode) => void;
  onPhoneChange: (phone: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
};

export type LeadFollowUpPickerProps = {
  label?: string;
  value: IstDateTime | null;
  onChange: (value: IstDateTime | null) => void;
  disabled?: boolean;
};

export type LeadDuplicateWarningProps = {
  duplicates: LeadDuplicate[];
};

export type LeadOutcomePickerProps = {
  value: LeadOutcome | null;
  onChange: (outcome: LeadOutcome) => void;
  disabled?: boolean;
};

export type LeadOutcomeDialogProps = {
  open: boolean;
  title: string;
  isSaving?: boolean;
  onCancel: () => void;
  onSubmit: (outcome: LeadOutcome) => void | Promise<void>;
};

export type LeadNudgeDialogProps = {
  open: boolean;
  kind: LeadNudgeKind;
  count: number;
  isSaving?: boolean;
  onNurture: () => void;
  onLost: () => void;
  onDismiss: () => void;
};

export type LeadNextStepDialogProps = {
  open: boolean;
  title?: string;
  isSaving?: boolean;
  /** When set, the follow-up is optional and Cancel closes the dialog. */
  onCancel?: () => void;
  onSave: (value: IstDateTime) => void | Promise<void>;
};

export type LeadCloseFlowDialogsProps = {
  flow: ReturnType<typeof useLeadCloseFlow>;
};

export type CrmSelectOption = { value: string; label: string };

export type LeadSelectFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: CrmSelectOption[];
  placeholder?: string;
  disabled?: boolean;
};

export type LeadComposerNoteFormProps = {
  isSaving?: boolean;
  onSubmit: (body: string) => Promise<boolean>;
};

type LeadComposerFormBase = {
  defaultOwnerId: string;
  ownerOptions: CrmSelectOption[];
  isSaving?: boolean;
};

export type LeadComposerCallFormProps = LeadComposerFormBase & {
  onSubmit: (input: LeadLogCallInput) => Promise<boolean>;
};

export type LeadComposerTaskFormProps = LeadComposerFormBase & {
  onSubmit: (input: CreateLeadTaskInput) => Promise<boolean>;
};

export type LeadComposerMeetingFormProps = LeadComposerFormBase & {
  memberOptions: CrmSelectOption[];
  onSubmit: (input: CreateLeadMeetingInput) => Promise<boolean>;
};

export type LeadComposerProps = {
  composer: ReturnType<typeof useLeadComposer>;
  defaultOwnerId: string;
  ownerOptions: CrmSelectOption[];
  memberOptions: CrmSelectOption[];
  notesOnly: boolean;
};

export type LeadTimelineItemProps = {
  entry: LeadTimelineEntry;
  authorName: string | null;
  canClose: boolean;
  canEditNote: boolean;
  canDelete: boolean;
  isSaving?: boolean;
  onClose: () => void;
  onDelete: () => void;
  onSaveNote: (body: string) => Promise<boolean>;
};

export type LeadTimelineProps = {
  entries: LeadTimelineEntry[];
  memberName: (id: string | null | undefined) => string;
  currentMemberId: string | null;
  isAdmin: boolean;
  /** Activities can be closed / deleted (false for converted leads and read-only users). */
  canEdit: boolean;
  actions: ReturnType<typeof useLeadTimelineActions>;
  onCloseEntry: (entry: LeadTimelineEntry) => void;
};

export type LeadLogCallDialogProps = {
  prompt: LeadLogPrompt | null;
  isSaving?: boolean;
  onSkip: () => void;
  onLog: (outcome: LeadOutcome, note: string) => Promise<void>;
};
