import type { ReactNode } from "react";

import type { useContentCard } from "@/features/production-planner/hooks/useContentCard";

import type { SocialPlatform } from "@/features/posts-management/constants/postsManagement";
import type { PostType } from "@/features/posts-management/types/types";
import type { ProductionPlanContentCardProps } from "@/features/production-planner/types/contentActions";
import type { ProductionPlanApprovalStatus, ProductionPlanContent } from "@/features/production-planner/types/types";

/** Editable copy of one content item (strings while editing). */
export type ContentFormValues = {
  itemName: string;
  shootDate: string;
  contextDescription: string;
  contentPillar: string;
  script: string;
  referenceLink: string;
  postType: PostType;
  socials: SocialPlatform[];
  managerApproval: ProductionPlanApprovalStatus;
  shootInchargeApproval: ProductionPlanApprovalStatus;
  clientApproval: ProductionPlanApprovalStatus;
  shootCompleted: boolean;
  shootNotes: string;
};

export type ContentApprovalField = "managerApproval" | "shootInchargeApproval" | "clientApproval";

export type ContentCardForm = {
  values: ContentFormValues;
  setField: <K extends keyof ContentFormValues>(field: K, value: ContentFormValues[K]) => void;
  /** Detail fields are editable (editing and not locked). */
  editingDetails: boolean;
  isSaving: boolean;
};

export type ContentCardHeaderProps = {
  content: ProductionPlanContent;
  index: number;
  editingDetails: boolean;
  isDraft: boolean;
  showStatus: boolean;
  overallStatus: ProductionPlanApprovalStatus;
  selectable: boolean;
  selected: boolean;
  onToggleSelected?: () => void;
};

export type ContentCardDetailsProps = ContentCardForm & {
  content: ProductionPlanContent;
  expandDetails: boolean;
};

export type ContentDetailFieldProps = {
  label: string;
  editing: boolean;
  input: ReactNode;
  /** The value shown when not editing; empty shows `emptyText`. */
  view: ReactNode;
  emptyText: string;
};

export type ContentClampedTextProps = {
  text: string;
  lines: number;
  expand: boolean;
};

export type ContentCardApprovalsProps = Pick<
  ProductionPlanContentCardProps,
  "canEditManagerApproval" | "canEditShootInchargeApproval" | "canEditClientApproval"
> & {
  values: ContentFormValues;
  isSaving: boolean;
  onApprovalChange: (field: ContentApprovalField, status: ProductionPlanApprovalStatus) => void;
};

export type ContentShootCompletedProps = {
  canEdit: boolean;
  canToggle: boolean;
  allApprovalsDone: boolean;
  checked: boolean;
  completed: boolean;
  isSaving: boolean;
  onChange: (checked: boolean) => void;
};

export type ContentApprovalFieldProps = {
  label: string;
  status: ProductionPlanApprovalStatus;
  canChange: boolean;
  disabled: boolean;
  onChange: (status: ProductionPlanApprovalStatus) => void;
};

export type ContentCardFooterProps = {
  isEditing: boolean;
  isSaving: boolean;
  canSave: boolean;
  showMutations: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
};

export type ContentCardConfirmsProps = {
  itemName: string;
  card: Pick<
    ReturnType<typeof useContentCard>,
    | "isDeleteOpen"
    | "setIsDeleteOpen"
    | "confirmDelete"
    | "pendingShootCompleted"
    | "closeShootConfirm"
    | "confirmShootCompleted"
    | "isSaving"
  >;
};
