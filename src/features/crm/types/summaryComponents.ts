import type { ReactNode } from "react";

import type { Lead, LeadStage } from "@/features/crm/types/types";

export type LeadWinProgressProps = { stage: LeadStage; className?: string };

export type CrmSummaryCardProps = {
  label: string;
  value: ReactNode;
  hint?: string;
  /** 0-100 bar under the hint. */
  progress?: number;
  rows?: { label: string; value: number }[];
  onClick?: () => void;
};

export type CrmChipsProps<T extends string> = {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
};

export type LeadsStatusStripProps = {
  leads: Lead[];
  /** Status the list is filtered to; highlighted in the strip. */
  active?: LeadStatusChip | null;
  /** Omitted by the loading skeleton, so cells render as plain boxes phantom-ui can look inside. */
  onSelect?: (status: LeadStatusChip) => void;
};

export type BoardSummaryProps = { leads: Lead[] };

export type LeadStatusChip = "active" | "won" | "lost" | "all" | "deleted";
