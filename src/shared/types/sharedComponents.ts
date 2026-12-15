import type { ComponentProps, ReactNode, RefObject } from "react";
import type { NavLinkProps } from "react-router";
import type { StatCardTrend } from "@/shared/types/statsCards";
import type { StatusKey } from "@/features/posts-management/types/types";
import type { PostStatusFilterTarget } from "@/shared/utils/postStatusFilterUtils";

export type ListingFiltersChromeProps = {
  children?: ReactNode;
  /** Always visible (search). Never goes into the Filters sheet. */
  search?: ReactNode;
  /** Shown on the mobile Filters button when > 0. */
  activeCount?: number;
  /**
   * Override for the sheet rule. Defaults to `Children` count.
   * Use when one child wraps multiple controls (e.g. client + project).
   */
  filterCount?: number;
  title?: string;
  description?: string;
  className?: string;
  /** Extra controls always visible (e.g. bulk bar) — before search. */
  leading?: ReactNode;
  footer?: ReactNode;
  /** Less used filters: a "Filters" popover on desktop, inside the sheet on mobile. */
  more?: ReactNode;
  /** How many of the `more` filters are set. */
  moreActiveCount?: number;
};

export type ListingFiltersSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  children: ReactNode;
  /** Optional Clear / Apply row. Defaults to a Close button. */
  footer?: ReactNode;
};

export type ActiveAssignmentTagProps = {
  label: string;
  meta?: string;
  badge?: ReactNode;
  disabled?: boolean;
  onSelect: () => void;
};
export type ActiveAssignmentTagsProps = {
  children: ReactNode;
  emptyMessage: string;
  isLoading: boolean;
};

export type DirectoryPaginationProps = {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
};

export type PostStatusFilterProps = {
  options: StatusKey[];
  showAll: boolean;
  activeStatuses: StatusKey[];
  onToggle: (target: PostStatusFilterTarget) => void;
  label?: string;
  className?: string;
};

export type ActiveStatusSwitchFieldProps = {
  entityLabel: "client" | "project";
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
};

export type ActiveStatusFilterProps = {
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  disabled?: boolean;
  placeholder?: string;
};

export type PasswordInputProps = Omit<ComponentProps<"input">, "type"> & {
  containerClassName?: string;
};

export type ListingSearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  disabled?: boolean;
};

export type StatCardTrendProps = {
  delta: string;
  deltaLabel: string;
  trend?: StatCardTrend;
};

export type TransitionLinkProps = NavLinkProps & {
  children?: ReactNode;
};

export type MonthSelectorProps = {
  year: number;
  month: number;
  onSelect: (date: Date) => void;
  className?: string;
};

export type PageTransitionMainProps = {
  mainRef: RefObject<HTMLElement | null>;
  className?: string;
};
