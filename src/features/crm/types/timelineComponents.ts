import type { CreateLeadMeetingInput, CreateLeadTaskInput } from "@/features/crm/types/activityInputTypes";
import type { LeadOutcome } from "@/features/crm/types/leadActionTypes";
import type { LeadTimelineEntry } from "@/features/crm/types/timelineTypes";
import type { LeadLogCallInput, LeadLogPrompt } from "@/features/crm/types/leadFlowTypes";
import type { useLeadComposer } from "@/features/crm/hooks/useLeadComposer";
import type { useLeadTimelineActions } from "@/features/crm/hooks/useLeadTimelineActions";
import type { CrmSelectOption } from "@/features/crm/types/formComponents";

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

export type LeadTimelineSystemRowProps = {
  entry: LeadTimelineEntry;
  authorName: string | null;
};

export type LeadTimelineSystemRunProps = {
  entries: LeadTimelineEntry[];
  memberName: (id: string | null | undefined) => string;
};

export type LeadTimelineNoteEditorProps = {
  initial: string;
  isSaving: boolean;
  onSave: (body: string) => Promise<boolean>;
  onDone: () => void;
};
