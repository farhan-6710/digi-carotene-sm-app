import type { TeamMemberRole } from "@/features/team-management/constants/teamMemberRoles";

export type TeamMemberFormValues = {
  memberName: string;
  email: string;
  mobileNumber: string;
  teamRole: TeamMemberRole;
  onLeave: boolean;
};

export type TeamMemberFormField = keyof Omit<TeamMemberFormValues, "onLeave">;

export type UseTeamMemberDialogOptions = {
  reload: () => Promise<void>;
  setError: (message: string | null) => void;
};

