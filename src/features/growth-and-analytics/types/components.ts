import type { DateFiltersTwoProps } from "@/shared/types/formControls";

import type { ReactNode } from "react";

import type {
  ContentPostRow,
  GrowthPostDetailView,
} from "@/features/growth-and-analytics/types/content";
import type { ReportRow, ReportType } from "@/features/growth-and-analytics/types/reports";

export type GrowthRefetchModalProps = {
  open: boolean;
  percent: number;
  label: string;
  onCancel: () => void;
  /** Extra soft note under the progress bar (e.g. Meta follower cap). */
  footnote?: string;
  title?: string;
  description?: string;
  cancelLabel?: string;
};

export type ContentPostsTableProps = {
  rows: ContentPostRow[];
  /** Facebook live rows use reactions/comments/shares instead of reach/saves. */
  variant?: "instagram" | "facebook";
};

export type GrowthPostProfileCardProps = {
  view: GrowthPostDetailView;
};

export type ReportsTableProps = {
  rows: ReportRow[];
  isLoading?: boolean;
};

export type GrowthReportTabsProps = {
  activeType: ReportType | "all";
  onTypeChange: (type: ReportType | "all") => void;
};

export type GrowthSelectedAccountProviderProps = {
  children: ReactNode;
  /** When set, only organic accounts linked to this client (client portal). */
  clientId?: string | null;
};

export type GrowthSelectedAdAccountProviderProps = {
  children: ReactNode;
  /** When set, only ad accounts linked to this client (client portal). */
  clientId?: string | null;
};

export type GrowthRefetchButtonProps = {
  disabled: boolean;
  onClick: () => void;
};

export type GrowthGenerateReportButtonProps = {
  isGenerating: boolean;
  disabled: boolean;
  onClick: () => void;
};

export type GrowthPageFilterActionsProps = {
  accountSelect: ReactNode;
  showFilters: boolean;
  filtersTitle: string;
  leading: ReactNode;
  dateFilterProps: DateFiltersTwoProps;
};

export type PostMetricColumn = {
  label: string;
  accent?: boolean;
  value: (row: ContentPostRow) => string;
};

export type ContentPostMetricCellProps = {
  label: string;
  value: string;
  accent?: boolean;
};

export type ContentPostCaptionCellProps = {
  row: ContentPostRow;
  href: string | null;
};
