import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import type { LeadStage } from "@/features/crm/types/types";
import type { LeadDuplicate } from "@/features/crm/types/leadActionTypes";
import type { LeadFormField, LeadFormValues } from "@/features/crm/types/leadFlowTypes";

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

export type CrmSegmentItem<T extends string> = { id: T; label: string; icon?: LucideIcon; count?: number };

export type CrmSegmentedControlProps<T extends string> = {
  label: string;
  items: readonly CrmSegmentItem<T>[];
  value: T;
  onChange: (id: T) => void;
};

export type CrmPageHeaderProps = { actionsRef: (node: HTMLDivElement | null) => void };

export type CrmSectionProps = {
  actions?: ReactNode;
  error?: string | null;
  onRetry?: () => void;
  dialog?: ReactNode;
  children: ReactNode;
};
