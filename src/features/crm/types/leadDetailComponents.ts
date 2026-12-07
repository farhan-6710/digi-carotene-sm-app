import type { Lead, LeadStage } from "@/features/crm/types/types";

export type LeadDetailHeaderProps = {
  lead: Lead;
  canReassign: boolean;
  canConvert: boolean;
  canMerge: boolean;
  canDelete: boolean;
  ownerOptions: { value: string; label: string }[];
  onStage: (stage: LeadStage) => void;
  onOwner: (ownerId: string) => void;
  onEdit: () => void;
  onMerge: () => void;
  onHistory: () => void;
  onDelete: () => void;
  onConvert: () => void;
  onQuickAction: (channel: "Call" | "WhatsApp") => void;
  onEditFollowUp?: () => void;
};

export type LeadContactActionsProps = Pick<LeadDetailHeaderProps, "lead" | "onQuickAction">;

export type LeadMoreActionsProps = Pick<LeadDetailHeaderProps, "canMerge" | "canDelete" | "onEdit" | "onMerge" | "onHistory" | "onDelete"> & {
  converted: boolean;
};

export type LeadDetailMetaFieldsProps = Pick<LeadDetailHeaderProps, "lead" | "canReassign" | "ownerOptions" | "onStage" | "onOwner" | "onEditFollowUp"> & {
  converted: boolean;
};

export type LeadFieldLabelProps = {
  children: string;
};

export type LeadOwnerFieldProps = Pick<LeadDetailHeaderProps, "lead" | "ownerOptions" | "onOwner"> & {
  editable: boolean;
};

export type LeadFollowUpFieldProps = Pick<LeadDetailHeaderProps, "lead" | "onEditFollowUp">;
