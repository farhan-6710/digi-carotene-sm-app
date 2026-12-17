import type { ReactNode } from "react";

import type { DirectoryTableColumn } from "@/shared/types/directory";
import type { DirectoryEmptyAction } from "@/shared/types/directoryEmpty";

/** Title, copy and grid for one project kind's directory. */
type ProjectDirectoryConfig = {
  title: string;
  description: string;
  gridClass: string;
  emptyMessage: string;
};

/** Directory table shared by SM, dev and other projects. */
export type ProjectDirectoryTableProps<TProject extends { id: string }, TFilter extends string> = {
  /** Shown under the empty message when nothing is filtered. */
  emptyAction?: DirectoryEmptyAction;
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

/** Props of each kind's own table; `useProjectDirectory` supplies all but loading and edit. */
export type ProjectTableProps<TProject extends { id: string }, TFilter extends string> = Omit<
  ProjectDirectoryTableProps<TProject, TFilter>,
  "statusOptions" | "config" | "columns" | "bulkGridClass" | "selectAllLabel" | "renderRow"
> & {
  canEdit: boolean;
  onToggleSelect?: (projectId: string) => void;
  onEditProject: (project: TProject) => void;
};

export type ProjectTableRowProps<TProject> = {
  project: TProject;
  canEdit: boolean;
  canDelete?: boolean;
  selected?: boolean;
  onToggleSelect?: (projectId: string) => void;
  onEditProject: (project: TProject) => void;
};

/** Row fields the directory search looks at. */
export type SearchableProject = {
  id: string;
  project_name: string;
  clients?: { client_name: string } | null;
  team_members?: { member_name: string } | null;
  description?: string | null;
};

export type UseProjectDirectoryOptions<TProject, TFilter extends string> = {
  projects: TProject[];
  reload: () => Promise<void>;
  /** A stable function, such as `filterByActiveStatus`. */
  filterByStatus: (projects: TProject[], filter: TFilter) => TProject[];
  initialFilter: TFilter;
  deleteByIds: (ids: string[]) => Promise<void>;
  deletedMessage: string;
};

export type ProjectDirectoryPageProps = {
  heading: string;
  description: string;
  error: string | null;
  onAdd: () => void;
  dialog: ReactNode;
  children: ReactNode;
};
