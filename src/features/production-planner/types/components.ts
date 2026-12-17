import type { ContentApprovalFilterId } from "@/features/production-planner/constants/contentApprovalFilters";
import type { ProductionPlan, ProductionPlanApprovalStatus } from "@/features/production-planner/types/types";
import type { DirectoryEmptyAction } from "@/shared/types/directoryEmpty";

export type ProductionPlansTableProps = {
  /** Shown under the empty message when nothing is filtered. */
  emptyAction?: DirectoryEmptyAction;
  plans: ProductionPlan[];
  isLoading: boolean;
  canEdit: boolean;
  canDelete?: boolean;
  selectedIds?: string[];
  allVisibleSelected?: boolean;
  isDeleting?: boolean;
  onToggleSelect?: (planId: string) => void;
  onToggleAllVisible?: () => void;
  onClearSelection?: () => void;
  onBulkDelete?: () => void | Promise<void>;
  onEdit: (plan: ProductionPlan) => void;
  clientFilter: string;
  onClientFilterChange: (clientId: string) => void;
  clientOptions: { value: string; label: string }[];
};

export type ProductionPlanClientFilterProps = {
  value: string;
  onChange: (clientId: string) => void;
  clients: { value: string; label: string }[];
  disabled?: boolean;
};

export type MoveContentsToProjectDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedCount: number;
  projects: { id: string; label: string }[];
  isLoadingProjects: boolean;
  isMoving: boolean;
  onConfirm: (projectId: string) => void;
};

export type ApprovalStatusSelectProps = {
  id?: string;
  value: ProductionPlanApprovalStatus;
  onChange: (value: ProductionPlanApprovalStatus) => void;
  disabled?: boolean;
  placeholder?: string;
  listTitle?: string;
};

export type ProductionPlanContentApprovalFilterProps = {
  value: ContentApprovalFilterId;
  onChange: (value: ContentApprovalFilterId) => void;
  disabled?: boolean;
};

export type ClientProductionPlansSectionProps = {
  plans: ProductionPlan[];
  isLoading: boolean;
};

export type ProductionPlanMultiSelectProps = {
  value: string[];
  onChange: (planIds: string[]) => void;
  disabled?: boolean;
  excludePlanIds?: string[];
  placeholder?: string;
  preload?: boolean;
};

export type ProductionPlanRowProps = {
  plan: ProductionPlan;
  canEdit: boolean;
  canDelete?: boolean;
  selected?: boolean;
  onToggleSelect?: (planId: string) => void;
  onEdit: (plan: ProductionPlan) => void;
};

export type ProductionPlanSummaryCardProps = {
  plan: ProductionPlan;
};

export type ApprovalStatusBadgeProps = {
  status: ProductionPlanApprovalStatus;
};
