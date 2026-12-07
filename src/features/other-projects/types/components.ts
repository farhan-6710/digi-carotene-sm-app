import type { ProjectFormSeeds } from "@/features/sm-projects/types/projectDialog";
import type { ActiveStatusFilterId } from "@/shared/constants/activeStatusFilter";
import type {
  CreateOtherProjectInput,
  OtherProjectListItem,
  UpdateOtherProjectInput,
} from "@/features/other-projects/types/types";
import type { OtherProjectFormValues } from "@/features/other-projects/utils/otherProjectFormUtils";

export type OtherProjectsTableProps = {
  projects: OtherProjectListItem[];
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
  onEditProject: (project: OtherProjectListItem) => void;
  statusFilter: ActiveStatusFilterId;
  onStatusFilterChange: (value: ActiveStatusFilterId) => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
};

export type OtherProjectsTableRowProps = {
  project: OtherProjectListItem;
  canEdit: boolean;
  canDelete?: boolean;
  selected?: boolean;
  onToggleSelect?: (projectId: string) => void;
  onEditProject: (project: OtherProjectListItem) => void;
};

export type OtherProjectDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditing: boolean;
  isSaving?: boolean;
  values: OtherProjectFormValues;
  formSeeds?: ProjectFormSeeds | null;
  onFieldChange: <K extends keyof OtherProjectFormValues>(
    field: K,
    value: OtherProjectFormValues[K],
  ) => void;
  onSave: () => void;
  onDelete?: () => void | Promise<void>;
};

export type OtherProjectProfileCardProps = {
  project: OtherProjectListItem;
  hideClientLink?: boolean;
};

export type { CreateOtherProjectInput, UpdateOtherProjectInput };
