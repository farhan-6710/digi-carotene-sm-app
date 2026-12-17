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
