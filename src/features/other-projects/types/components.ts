import type { ProjectTableProps, ProjectTableRowProps } from "@/features/sm-projects/types/projectDirectory";
import type { ProjectFormSeeds } from "@/features/sm-projects/types/projectDialog";
import type { ActiveStatusFilterId } from "@/shared/constants/activeStatusFilter";
import type { OtherProjectListItem } from "@/features/other-projects/types/types";
import type { OtherProjectFormValues } from "@/features/other-projects/utils/otherProjectFormUtils";

export type OtherProjectsTableProps = ProjectTableProps<OtherProjectListItem, ActiveStatusFilterId>;

export type OtherProjectsTableRowProps = ProjectTableRowProps<OtherProjectListItem>;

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
