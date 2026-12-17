import type { DevProjectListItem } from "@/features/dev-projects/types/types";
import type { OtherProjectListItem } from "@/features/other-projects/types/types";
import type { ActiveStatusFilterId } from "@/shared/constants/activeStatusFilter";
import type { ProjectListItem, ProjectKind } from "@/features/sm-projects/types/types";
import type { DirectoryEmptyAction } from "@/shared/types/directoryEmpty";

export type ProjectsTableRowProps = {
  project: ProjectListItem;
  canEdit: boolean;
  canDelete?: boolean;
  selected?: boolean;
  onToggleSelect?: (projectId: string) => void;
  onEditProject: (project: ProjectListItem) => void;
};

export type ProjectsTableProps = {
  /** Shown under the empty message when nothing is filtered. */
  emptyAction?: DirectoryEmptyAction;
  projects: ProjectListItem[];
  isLoading: boolean;
  canEdit: boolean;
  canDelete?: boolean;
  selectedIds?: string[];
  allVisibleSelected?: boolean;
  isDeleting?: boolean;
  onToggleSelect?: (projectId: string) => void;
  onToggleAllVisible?: () => void;
  onClearSelection?: () => void;
  onBulkDelete?: () => void | Promise<void>;
  onEditProject: (project: ProjectListItem) => void;
  statusFilter: ActiveStatusFilterId;
  onStatusFilterChange: (
    filter: ActiveStatusFilterId,
  ) => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
};

export type ProjectMultiSelectProps = {
  value: string[];
  onChange: (projectIds: string[]) => void;
  disabled?: boolean;
  excludeProjectIds?: string[];
  placeholder?: string;
  preload?: boolean;
};

export type ClientProjectsSectionProps = {
  projects: ProjectListItem[];
  devProjects: DevProjectListItem[];
  otherProjects: OtherProjectListItem[];
  isLoading: boolean;
};

export type ClientProjectsGroupProps = {
  title: string;
  kind: ProjectKind;
  projects: Pick<ProjectListItem, "id" | "project_name" | "team_members">[];
  buildDetailPath: (projectId: string) => string;
};
