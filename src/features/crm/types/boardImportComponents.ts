import type { StageConfigItem } from "@/features/crm/types/settingsTypes";
import type { Lead, LeadStage } from "@/features/crm/types/types";
import type { LeadImportDuplicateMode, LeadImportField, LeadImportMapping, LeadImportRow, LeadImportSummary } from "@/features/crm/types/leadImportTypes";
import type { LeadOption } from "@/features/crm/types/listComponents";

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
