import type { ProjectFormValues } from "@/features/sm-projects/types/projectForm";
import type { TeamMember } from "@/features/team-management/types/types";
import type {
  ProjectClient,
  ProjectManager,
} from "@/features/sm-projects/types/types";

export type ProjectFormSeeds = {
  client: ProjectClient | null;
  manager: ProjectManager | null;
  teamMembers: Pick<TeamMember, "id" | "member_name">[];
};

export type ProjectDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  isEditing: boolean;
  isSaving?: boolean;
  /** When true, only social profile URL fields are editable. */
  socialsOnly?: boolean;
  values: ProjectFormValues;
  formSeeds?: ProjectFormSeeds | null;
  onFieldChange: (
    field: keyof Pick<
      ProjectFormValues,
      | "projectName"
      | "facebook"
      | "instagram"
      | "linkedin"
      | "youtube"
      | "google"
      | "startDate"
      | "etaDate"
      | "committedSinglePosts"
      | "committedCarousels"
      | "committedReels"
      | "committedStories"
      | "committedVideos"
    >,
    value: string,
  ) => void;
  onClientChange: (clientId: string) => void;
  onManagerChange: (managerId: string) => void;
  onTeamMemberIdsChange: (teamMemberIds: string[]) => void;
  onActiveChange: (isActive: boolean) => void;
  onSave: () => void;
  onDelete?: () => void;
};

export type ProjectManagerSelectProps = {
  value: string;
  onChange: (managerId: string) => void;
  disabled?: boolean;
  preload?: boolean;
  seedManager?: ProjectManager | null;
};

export type ProjectTeamMembersSelectProps = {
  value: string[];
  onChange: (memberIds: string[]) => void;
  excludeMemberIds?: string[];
  disabled?: boolean;
  preload?: boolean;
  seedMembers?: Pick<TeamMember, "id" | "member_name">[];
};

export type ProjectDialogSocialFieldsProps = {
  values: ProjectFormValues;
  onFieldChange: (
    field: "facebook" | "instagram" | "linkedin" | "youtube" | "google",
    value: string,
  ) => void;
  disabled?: boolean;
};

/** Everything the SM dialog shows outside socials-only mode. */
export type ProjectDialogFullFieldsProps = Pick<
  ProjectDialogProps,
  | "open"
  | "isEditing"
  | "values"
  | "formSeeds"
  | "onFieldChange"
  | "onClientChange"
  | "onManagerChange"
  | "onTeamMemberIdsChange"
  | "onActiveChange"
> & { disabled: boolean };
