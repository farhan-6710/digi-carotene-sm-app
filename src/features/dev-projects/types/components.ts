import type { ProjectFormSeeds } from "@/features/sm-projects/types/projectDialog";
import type { DevProjectStatusFilterId } from "@/features/dev-projects/constants/devProjectStatus";
import type {
  CreateDevProjectInput,
  DevProjectListItem,
  UpdateDevProjectInput,
} from "@/features/dev-projects/types/types";
import type { DevProjectFormValues } from "@/features/dev-projects/utils/devProjectFormUtils";

export type DevProjectsTableProps = {
  projects: DevProjectListItem[];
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
  onEditProject: (project: DevProjectListItem) => void;
  statusFilter: DevProjectStatusFilterId;
  onStatusFilterChange: (value: DevProjectStatusFilterId) => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
};

export type DevProjectsTableRowProps = {
  project: DevProjectListItem;
  canEdit: boolean;
  canDelete?: boolean;
  selected?: boolean;
  onToggleSelect?: (projectId: string) => void;
  onEditProject: (project: DevProjectListItem) => void;
};

export type DevProjectDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditing: boolean;
  isSaving?: boolean;
  values: DevProjectFormValues;
  formSeeds?: ProjectFormSeeds | null;
  onFieldChange: <K extends keyof DevProjectFormValues>(
    field: K,
    value: DevProjectFormValues[K],
  ) => void;
  onSave: () => void;
  onDelete?: () => void | Promise<void>;
};

export type DevProjectLinkFieldsProps = {
  values: Pick<DevProjectFormValues, "repoUrl" | "stagingUrl" | "productionUrl">;
  onFieldChange: (field: "repoUrl" | "stagingUrl" | "productionUrl", value: string) => void;
  disabled: boolean;
};

export type DevProjectProfileCardProps = {
  project: DevProjectListItem;
  hideClientLink?: boolean;
};

export type { CreateDevProjectInput, UpdateDevProjectInput };

export type DevProjectExternalLinkProps = {
  href: string | null;
  label: string;
};
