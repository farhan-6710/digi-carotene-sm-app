import type { ContentApprovalFilterId } from "@/features/production-planner/constants/contentApprovalFilters";
import type {
  ProductionPlan,
  ProductionPlanContent,
  ProductionPlanApprovalStatus,
} from "./types";
import type { ProductionPlanFormValues } from "../utils/productionPlanFormUtils";
import type { PostType } from "@/features/posts-management/types/types";

export type ProductionPlansTableProps = {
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

export type ProductionPlanDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditing: boolean;
  isSaving?: boolean;
  values: ProductionPlanFormValues;
  onFieldChange: (field: keyof ProductionPlanFormValues, value: string) => void;
  onSave: () => void;
  onDelete?: () => void;
};

export type ProductionPlanContentSavePayload = {
  itemName: string;
  shootDate: string | null;
  contextDescription: string | null;
  contentPillar: string | null;
  script: string | null;
  referenceLink: string | null;
  managerApproval: ProductionPlanApprovalStatus;
  shootInchargeApproval: ProductionPlanApprovalStatus;
  clientApproval: ProductionPlanApprovalStatus;
  shootCompleted: boolean;
  shootNotes: string | null;
  postType: PostType;
  socials: string[] | null;
};

export type ProductionPlanContentsListProps = {
  contents: ProductionPlanContent[];
  isLoading: boolean;
  canEdit: boolean;
  canEditManagerApproval: boolean;
  canEditShootInchargeApproval: boolean;
  canEditClientApproval: boolean;
  canEditShootCompleted?: boolean;
  lockDetails?: boolean;
  showMutations?: boolean;
  canMoveToPosts?: boolean;
  selectedContentIds?: string[];
  onToggleContentSelected?: (contentId: string) => void;
  onToggleSelectAllEligible?: () => void;
  onOpenMoveTo?: () => void;
  draftContent?: ProductionPlanContent | null;
  draftFocusKey?: number;
  onSave: (id: string, payload: ProductionPlanContentSavePayload) => Promise<void>;
  onDuplicate: (content: ProductionPlanContent) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onDiscardDraft?: () => void;
  emptyMessage?: string;
};

export type ProductionPlanContentCardProps = {
  content: ProductionPlanContent;
  index: number;
  canEdit: boolean;
  canEditManagerApproval: boolean;
  canEditShootInchargeApproval: boolean;
  canEditClientApproval: boolean;
  canEditShootCompleted?: boolean;
  lockDetails?: boolean;
  showMutations?: boolean;
  /** Show full context/script without line clamp (e.g. post detail). */
  expandDetails?: boolean;
  isDraft?: boolean;
  selectable?: boolean;
  selected?: boolean;
  onToggleSelected?: () => void;
  onOpenLightbox?: () => void;
  onSave: (id: string, payload: ProductionPlanContentSavePayload) => Promise<void>;
  onDuplicate: (content: ProductionPlanContent) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onDiscard?: () => void;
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
