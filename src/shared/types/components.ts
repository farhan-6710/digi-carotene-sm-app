import type { KeyboardEvent, ReactNode } from "react";
import type { DateRange } from "react-day-picker";

import type { AnalyticsQuickPeriodId } from "@/features/analytics/constants/analyticsFilters";
import type { DateFiltersTwoPeriodId } from "@/shared/constants/dateFiltersTwo";

export type ConfirmationModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmVariant?: "default" | "destructive";
  loading?: boolean;
  /** Optional form fields or extra content between description and actions. */
  children?: ReactNode;
  onConfirm: () => void | Promise<void>;
};

export type ImagePreviewModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  src: string;
  alt?: string;
};

export type PageHeaderProps = {
  heading?: string;
  description?: string;
  backButton?: ReactNode;
  actions?: ReactNode;
};

export type StatsCardsProps = {
  cards: import("@/shared/types/statsCards").StatCardItem[];
  isLoading?: boolean;
};

export type SocialPlatformButtonsProps = {
  socials: import("@/shared/constants/socialPlatforms").SocialLinkMap | null;
  className?: string;
};

export type LoadingSpinnerProps = {
  size?: "sm" | "md" | "lg";
  className?: string;
};

export type CenteredLoadingProps = {
  className?: string;
};

export type TableLoadingStateProps = {
  minHeight?: number;
};

export type ErrorBannerProps = {
  message: string;
  /** Shows a Retry button when set. */
  onRetry?: () => void;
};

export type DirectoryTableColumn = {
  label: string;
  /** Full name for tooltip when `label` is truncated. Defaults to `label`. */
  title?: string;
  align?: "right";
  /** Stable id — required for reorderable headers. */
  id?: string;
  /** Opt-in: column menu (click / keyboard / context menu) to Move left/right. */
  reorderable?: boolean;
  /** When set, renders instead of the text label (e.g. bulk select-all checkbox). */
  header?: ReactNode;
};

export type DirectoryBulkCheckboxProps = {
  checked: boolean;
  onCheckedChange: () => void;
  ariaLabel: string;
  disabled?: boolean;
};

export type DirectoryBulkDeleteBarProps = {
  selectedCount: number;
  singularLabel: string;
  pluralLabel: string;
  isDeleting?: boolean;
  onClear: () => void;
  onConfirmDelete: () => void | Promise<void>;
};

export type DirectoryTableProps = {
  title: string;
  description: string;
  gridClass: string;
  columns: DirectoryTableColumn[];
  isLoading: boolean;
  isEmpty: boolean;
  emptyMessage: string;
  headerAside?: ReactNode;
  /** Full-width filter/toolbar row under the title (keeps column headers aligned). */
  filters?: ReactNode;
  children: ReactNode;
  divided?: boolean;
  gridStyle?: import("react").CSSProperties;
  /**
   * Client-side pagination (default true): render one page of rows with
   * shadcn Pagination controls. Keep fetch-all + browser filters.
   */
  paginated?: boolean;
  /**
   * Forces a wider track so many columns scroll horizontally.
   * Existing pages omit this and keep the default min width.
   */
  contentMinWidthPx?: number;
  /**
   * Called when the user moves a reorderable column left/right.
   * Parent owns order state (and persistence). Omit = no column menu.
   */
  onColumnMove?: (columnId: string, direction: "left" | "right") => void;
};

export type PageShellProps = {
  heading: string;
  description: string;
  actions?: ReactNode;
  error?: string | null;
  onRetry?: () => void;
  children: ReactNode;
  dialog?: ReactNode;
};

export type PageContentProps = {
  className?: string;
  children: ReactNode;
};

export type ShellNavSubItem = {
  label: string;
  to: string;
  /** Red count pill (hidden when 0 / undefined). */
  badge?: number;
};

export type ShellNavItem = {
  label: string;
  to: string;
  icon: import("@/shared/constants/shellNavIcons").ShellNavIconKey;
  /** When present, the item renders as an expandable group with sub-links. */
  children?: ShellNavSubItem[];
  /** Red count pill (hidden when 0 / undefined). */
  badge?: number;
};

export type ShellNavBadgeProps = {
  count?: number;
  collapsed?: boolean;
};

export type ShellQuickAction = {
  title: string;
  description: string;
  buttonLabel: string;
  buttonTo: string;
};

export type MemberInitialsAvatarProps = {
  name: string;
  size?: "sm" | "md";
  className?: string;
};

export type ShellSidebarConfig = {
  homeLink: string;
  initials: string;
  brandName: string;
  brandSubtitle?: string;
  nav: ShellNavItem[];
  quickAction?: ShellQuickAction;
  searchPlaceholder?: string;
};

export type ShellSidebarContentProps = {
  config: ShellSidebarConfig;
  collapsed: boolean;
  onNavigate?: () => void;
};

export type ShellSidebarProps = {
  config: ShellSidebarConfig;
  collapsed: boolean;
};

export type ShellMobileNavSheetProps = {
  config: ShellSidebarConfig;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sheetDescription: string;
};

export type PortalUserHeaderMenuProps = {
  accountPath: string;
  settingsPath?: string;
};

export type AppShellLayoutProps = {
  sidebarConfig: ShellSidebarConfig;
  /** When set, shows the user avatar menu (account, settings, sign out). */
  accountPath?: string;
  settingsPath?: string;
  headerCenter?: ReactNode;
  headerActions?: ReactNode;
  mobileNavDescription: string;
};

export type DetailPageLoadingProps = {
  backButton?: ReactNode;
  minHeight?: number;
};

export type MultiSelectOption = {
  value: string;
  label: string;
  /** Optional subset heading shown above this option in the list. */
  group?: string;
};

export type MultiSelectProps = {
  id?: string;
  value: string[];
  onChange: (value: string[]) => void;
  options: MultiSelectOption[];
  isLoading?: boolean;
  disabled?: boolean;
  label?: string;
  placeholder?: string;
  emptyMessage?: string;
  excludeValues?: string[];
  /** Shown on selected chips when the option label is not in `options` yet. */
  fallbackSelectedLabel?: string;
  onOpenChange?: (open: boolean) => void;
};

export type TagInputProps = {
  id?: string;
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
  label?: string;
  placeholder?: string;
};

export type DateRangePickerProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  range: DateRange | undefined;
  rangeLabel: string;
  isActive: boolean;
  onRangeChange: (range: DateRange | undefined) => void;
  onApply: () => void;
  onClear: () => void;
  onKeyDown: (event: KeyboardEvent) => void;
  error: string | null;
};

export type DateFiltersProps = {
  quickPeriods: readonly { id: AnalyticsQuickPeriodId; label: string }[];
  activeQuickPeriod: AnalyticsQuickPeriodId | null;
  isDateRangeActive: boolean;
  periodLabel: string;
  rangeButtonLabel: string;
  pickerRange: DateRange | undefined;
  isPickerOpen: boolean;
  pickerError: string | null;
  onToggleQuickPeriod: (period: AnalyticsQuickPeriodId) => void;
  onClearFilters: () => void;
  onClearDateRange: () => void;
  onApplyDateRange: () => void;
  onPickerRangeChange: (range: DateRange | undefined) => void;
  onPickerOpenChange: (open: boolean) => void;
  onPickerKeyDown: (event: KeyboardEvent) => void;
};

export type DateFiltersTwoFilterState =
  | { mode: "all" }
  | { mode: "period"; period: DateFiltersTwoPeriodId }
  | { mode: "range"; from: Date; to: Date };

export type DateFiltersTwoProps = {
  activeQuickPeriod: DateFiltersTwoPeriodId | null;
  isDateRangeActive: boolean;
  periodLabel: string;
  rangeButtonLabel: string;
  pickerRange: DateRange | undefined;
  isPickerOpen: boolean;
  pickerError: string | null;
  onToggleQuickPeriod: (period: DateFiltersTwoPeriodId) => void;
  onClearFilters: () => void;
  onClearDateRange: () => void;
  onApplyDateRange: () => void;
  onPickerRangeChange: (range: DateRange | undefined) => void;
  onPickerOpenChange: (open: boolean) => void;
  onPickerKeyDown: (event: KeyboardEvent) => void;
};

export type DatePickerProps = {
  id?: string;
  label?: string;
  /** `yyyy-MM-dd` or empty string when unset. */
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  clearable?: boolean;
  onClear?: () => void;
  className?: string;
};

/** Compact date filter for directory listing headers (`yyyy-MM-dd` or ""). */
export type ListingDateFilterProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
};

export type DirectoryTableRowProps = {
  to: string;
  className?: string;
  children: import("react").ReactNode;
};

/**
 * Scroll window for tall card/column lists. Tables should keep using
 * DirectoryTable pagination instead.
 */
export type VirtualizedListProps<T> = {
  items: T[];
  /** Estimated row height in px, used only until a row is measured. */
  estimateSize: number;
  getItemKey: (item: T, index: number) => string;
  children: (item: T, index: number) => import("react").ReactNode;
  className?: string;
  overscan?: number;
  empty?: import("react").ReactNode;
  onWheel?: import("react").WheelEventHandler<HTMLDivElement>;
};

export type ShellNavSearchProps = {
  nav: ShellNavItem[];
  placeholder?: string;
  className?: string;
};

export type ThemeModeToggleProps = {
  className?: string;
};
