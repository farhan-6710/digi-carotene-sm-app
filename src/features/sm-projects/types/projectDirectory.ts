import type { ReactNode } from "react";

import type { DirectoryTableColumn } from "@/shared/types/directory";

/** Title, copy and grid for one project kind's directory. */
export type ProjectDirectoryConfig = {
  title: string;
  description: string;
  gridClass: string;
  emptyMessage: string;
};

/** Directory table shared by SM, dev and other projects. */
export type ProjectDirectoryTableProps<TProject extends { id: string }, TFilter extends string> = {
  projects: TProject[];
  isLoading: boolean;
  canDelete?: boolean;
  selectedIds?: string[];
  allVisibleSelected?: boolean;
  isDeleting?: boolean;
  onToggleAllVisible?: () => void;
  onClearSelection?: () => void;
  onBulkDelete?: () => void | Promise<void>;
  statusFilter: TFilter;
  onStatusFilterChange: (value: TFilter) => void;
  statusOptions: Array<{ value: string; label: string }>;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  config: ProjectDirectoryConfig;
  columns: DirectoryTableColumn[];
  bulkGridClass: string;
  /** e.g. "Select all development projects". */
  selectAllLabel: string;
  renderRow: (project: TProject, selected: boolean) => ReactNode;
};
