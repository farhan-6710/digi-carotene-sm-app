import type { ReactNode } from "react";

import type { Lead } from "@/features/crm/types/types";

export type CrmSummaryCardProps = {
  label: string;
  value: ReactNode;
  hint?: string;
  rows?: { label: string; value: number }[];
  onClick?: () => void;
};

export type CrmChipsProps<T extends string> = {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
};

export type LeadsSummaryCardsProps = {
  leads: Lead[];
  onSelect: (status: LeadStatusChip) => void;
};

export type BoardSummaryProps = { leads: Lead[] };

export type LeadStatusChip = "active" | "won" | "lost" | "all" | "deleted";
