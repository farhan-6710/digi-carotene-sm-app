import type { ReactNode } from "react";

import type { CrmPicklistType } from "@/features/crm/types/settingsTypes";
import type { LeadTimelineEntry } from "@/features/crm/types/timelineTypes";
import type { Lead, LeadStage } from "@/features/crm/types/types";

export type PicklistLabel = (type: CrmPicklistType, key: string | null | undefined) => string;

/** One label / value row; `list` renders as chips (services, tags). */
export type LeadInfoRow = { label: string; value: string | null; list?: string[] };

export type LeadDetailSection = { title: string; rows: LeadInfoRow[] };

export type LeadDetailsCardProps = { lead: Lead; onEdit?: () => void };

export type LeadMetaCellProps = { label: string; hint?: string; className?: string; children: ReactNode };

export type LeadOpenItemsCardProps = {
  entries: LeadTimelineEntry[];
  canClose: boolean;
  onCloseEntry: (entry: LeadTimelineEntry) => void;
};

export type LeadDetailSidebarProps = LeadOpenItemsCardProps & LeadDetailsCardProps;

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
  onEditFollowUp?: () => void;
};

export type LeadContactActionsProps = {
  lead: Lead;
};

export type LeadMoreActionsProps = Pick<LeadDetailHeaderProps, "canMerge" | "canDelete" | "onEdit" | "onMerge" | "onHistory" | "onDelete"> & {
  converted: boolean;
};

export type LeadDetailMetaFieldsProps = Pick<LeadDetailHeaderProps, "lead" | "canReassign" | "ownerOptions" | "onStage" | "onOwner" | "onEditFollowUp"> & {
  converted: boolean;
};

export type LeadFieldLabelProps = {
  children: string;
};

export type LeadIdentityLineProps = { lead: Lead };

export type LeadOwnerFieldProps = Pick<LeadDetailHeaderProps, "lead" | "ownerOptions" | "onOwner"> & {
  editable: boolean;
};

export type LeadFollowUpFieldProps = Pick<LeadDetailHeaderProps, "lead" | "onEditFollowUp">;
