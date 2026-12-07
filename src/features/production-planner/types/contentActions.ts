import type { ProductionPlanContent, ProductionPlanApprovalStatus } from "@/features/production-planner/types/types";
import type { PostType } from "@/features/posts-management/types/types";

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

export type LightboxArrowsProps = {
  onPrevious: () => void;
  onNext: () => void;
};
