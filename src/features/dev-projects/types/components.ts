import type { ProjectTableProps, ProjectTableRowProps } from "@/features/sm-projects/types/projectDirectory";
import type { ProjectFormSeeds } from "@/features/sm-projects/types/projectDialog";
import type { DevProjectStatusFilterId } from "@/features/dev-projects/constants/devProjectStatus";
import type { DevProjectListItem } from "@/features/dev-projects/types/types";
import type { DevProjectFormValues } from "@/features/dev-projects/utils/devProjectFormUtils";

export type DevProjectsTableProps = ProjectTableProps<DevProjectListItem, DevProjectStatusFilterId>;

export type DevProjectsTableRowProps = ProjectTableRowProps<DevProjectListItem>;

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

export type DevProjectExternalLinkProps = {
  href: string | null;
  label: string;
};
