import type { Lead, LeadStage } from "@/features/crm/types/types";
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

export type LeadProfileCardProps = {
  lead: Lead;
};

export type LeadAddressCardProps = {
  address: string | null;
  canEdit: boolean;
  isSaving?: boolean;
  onSave: (address: string) => Promise<void>;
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
