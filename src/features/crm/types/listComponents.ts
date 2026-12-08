import type { CrmSavedView, StageConfigItem } from "@/features/crm/types/settingsTypes";
import type { Lead, LeadStage } from "@/features/crm/types/types";
import type { LeadColumnId, LeadListFilters } from "@/features/crm/types/leadListTypes";
import type { CSSProperties, ReactNode } from "react";

export type LeadOption = { value: string; label: string };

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
  isLoading?: boolean;
  /** Extra controls shown at the end of the bar. */
  trailing?: ReactNode;
  /** False when the list shows sort in its own header (Leads); the board keeps it here. */
  showSort?: boolean;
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
  /** View controls (sort, saved views, columns) in the list card's header. */
  toolbar?: ReactNode;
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

/** A pill-shaped single-choice filter, e.g. "Created: This week". */
export type LeadFilterSelectProps<T extends string> = {
  label: string;
  value: T;
  options: readonly T[];
  optionLabel: (option: T) => string;
  onChange: (value: T) => void;
};

export type LeadSortControlProps = Pick<LeadsFilterBarProps, "filters" | "onChange">;
