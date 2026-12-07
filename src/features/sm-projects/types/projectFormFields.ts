import type { ReactNode } from "react";

import type {
  ProjectClient,
  ProjectManager,
} from "@/features/sm-projects/types/types";
import type { ProjectFormSeeds } from "@/features/sm-projects/types/projectDialog";

/** Fields every project kind (SM, dev, other) has in its dialog. */
export type BaseProjectFormValues = {
  projectName: string;
  clientId: string;
  managerId: string;
  teamMemberIds: string[];
  startDate: string;
  etaDate: string;
};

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

/** Project row fields needed to open the edit dialog. */
export type ProjectDialogSource = {
  id: string;
  clients?: ProjectClient | null;
  team_members?: ProjectManager | null;
  team_member_ids?: string[];
};

export type ProjectClientFieldProps = {
  value: string;
  onChange: (clientId: string) => void;
  disabled: boolean;
  preload: boolean;
  seedClient?: ProjectClient | null;
  placeholder: string;
};

export type ProjectTeamFieldsProps = {
  managerId: string;
  teamMemberIds: string[];
  onManagerChange: (managerId: string) => void;
  onTeamMemberIdsChange: (teamMemberIds: string[]) => void;
  disabled: boolean;
  preload: boolean;
  seeds?: ProjectFormSeeds | null;
};

export type ProjectDateFieldsProps = {
  startDate: string;
  etaDate: string;
  onChange: (field: "startDate" | "etaDate", value: string) => void;
  disabled: boolean;
};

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

export type UseProjectDialogStateOptions<TProject, TValues> = {
  emptyValues: () => TValues;
  toFormValues: (project: TProject) => TValues;
  reload: () => Promise<void>;
  setError: (message: string | null) => void;
  /** Extra state to clear whenever the form resets (e.g. SM socials-only mode). */
  onReset?: () => void;
};

/** Options every project dialog hook takes from its page. */
export type ProjectDialogHookOptions = {
  reload: () => Promise<void>;
  setError: (message: string | null) => void;
};

export type ProjectOpenEditOptions = {
  /** SM executive path: only social profile URLs. */
  socialsOnly?: boolean;
};
