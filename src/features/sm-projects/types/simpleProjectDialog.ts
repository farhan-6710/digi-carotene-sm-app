import type { ReactNode } from "react";

import type { ProjectFormSeeds } from "@/features/sm-projects/types/projectDialog";
import type {
  BaseProjectFormValues,
  ProjectDialogHookOptions,
  UseProjectDialogStateOptions,
} from "@/features/sm-projects/types/projectFormFields";

/** Dev and other projects also have a free-text description. */
export type SimpleProjectFormValues = BaseProjectFormValues & { description: string };

/**
 * Field setter for the shared dialog. Dev / other hooks pass their own wider setter
 * (`<K extends keyof DevProjectFormValues>`); every key here has the same value type there.
 */
export type SimpleProjectFieldChange = <K extends keyof SimpleProjectFormValues>(
  field: K,
  value: SimpleProjectFormValues[K],
) => void;

export type SimpleProjectDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditing: boolean;
  isSaving?: boolean;
  values: SimpleProjectFormValues;
  formSeeds?: ProjectFormSeeds | null;
  onFieldChange: SimpleProjectFieldChange;
  onSave: () => void;
  onDelete?: () => void | Promise<void>;
  kindLabel: string;
  description: string;
  namePlaceholder: string;
  /** Rendered after the description field (e.g. dev environment links). */
  extraFields?: ReactNode;
  /** Rendered after the dates (status picker or active switch). */
  statusField?: ReactNode;
};

export type SimpleProjectDialogFooterProps = {
  isSaving: boolean;
  canSave: boolean;
  onSave: () => void;
  /** Shown only when set (editing with delete allowed). */
  onRequestDelete?: () => void;
};

/** Values every dev or other project save sends. */
type SimpleProjectInput = {
  projectName: string;
  clientId: string;
  managerId: string;
  teamMemberIds: string[];
  description: string | null;
  startDate: string | null;
  etaDate: string | null;
};

export type UseSimpleProjectDialogOptions<TProject, TValues> = ProjectDialogHookOptions &
  Pick<UseProjectDialogStateOptions<TProject, TValues>, "emptyValues" | "toFormValues"> & {
    create: (input: SimpleProjectInput, values: TValues) => Promise<void>;
    update: (projectId: string, input: SimpleProjectInput, values: TValues) => Promise<void>;
    remove: (projectId: string) => Promise<void>;
  };
