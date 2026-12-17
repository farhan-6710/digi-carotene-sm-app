import type { CSSProperties, ReactNode } from "react";
import type { DirectoryEmptyAction } from "@/shared/types/directoryEmpty";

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
  /** A button under the empty message, when the user can add the first item. */
  emptyAction?: DirectoryEmptyAction;
  headerAside?: ReactNode;
  /** Full-width filter/toolbar row under the title (keeps column headers aligned). */
  filters?: ReactNode;
  children: ReactNode;
  divided?: boolean;
  gridStyle?: CSSProperties;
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
  /** Total shown as a badge next to the title. */
  count?: number;
  /** Replaces the built-in pager in the footer (e.g. a list paged by its hook). */
  footer?: ReactNode;
  /** Shown instead of the table below `md` (e.g. stacked cards). */
  mobileContent?: ReactNode;
};

export type DirectoryTableRowProps = {
  to: string;
  className?: string;
  children: ReactNode;
};

export type DirectoryTableHeaderProps = Pick<
  DirectoryTableProps,
  "columns" | "gridClass" | "gridStyle" | "onColumnMove"
> & {
  divided: boolean;
  /** Wide scrolling table: headers truncate and stretch to the track. */
  isWide: boolean;
};

export type DirectoryTableTitleBarProps = Pick<
  DirectoryTableProps,
  "title" | "description" | "headerAside" | "filters" | "count"
>;

export type DirectoryTableHeaderCellProps = {
  column: DirectoryTableColumn;
  index: number;
  divided: boolean;
  truncate: boolean;
  canReorder: boolean;
  canMoveLeft: boolean;
  canMoveRight: boolean;
  onMove?: (direction: "left" | "right") => void;
};

export type BulkSelectColumnsOptions = {
  /** Bulk column shows only when deleting is allowed and select-all is wired. */
  enabled: boolean;
  allVisibleSelected: boolean;
  onToggleAllVisible?: () => void;
  /** e.g. "Select all clients". */
  ariaLabel: string;
  disabled: boolean;
};

export type DirectoryRowEditButtonProps = {
  /** Screen-reader text, e.g. "Edit client". */
  label: string;
  onClick: () => void;
};

export type TableRowsSkeletonProps = Pick<DirectoryTableProps, "columns" | "gridClass" | "gridStyle">;
