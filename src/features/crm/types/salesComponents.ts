import type { ReactNode } from "react";
import type { SalesDashboardMetrics } from "@/features/crm/types/sales";
import type { SalesLinkScope } from "@/features/crm/utils/salesLeadLinks";
import type { DateFiltersTwoFilterState } from "@/shared/types/formControls";

// ─── Sales tab ───────────────────────────────────────────────────────────────

type SalesTone = "default" | "good" | "bad";

export type SalesKpiTileProps = {
  label: string;
  value: string;
  hint?: string;
  tone?: SalesTone;
  href?: string;
};

export type SalesSectionProps = {
  metrics: SalesDashboardMetrics;
  scope: SalesLinkScope;
};

export type SalesRepTableProps = SalesSectionProps & {
  memberName: (id: string | null | undefined) => string;
};

export type SalesFilterBarProps = {
  ownerIds: string[];
  sources: string[];
  canViewTeam: boolean;
  ownerOptions: { value: string; label: string }[];
  sourceOptions: { value: string; label: string }[];
  onOwnerIdsChange: (ids: string[]) => void;
  onSourcesChange: (keys: string[]) => void;
};

export type SalesDashboardPanelProps = {
  filter: DateFiltersTwoFilterState;
  periodLabel: string;
  /** Period picker, shown first in the panel's filter row. */
  dateFilters: ReactNode;
};
