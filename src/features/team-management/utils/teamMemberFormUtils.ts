import { DEFAULT_TEAM_MEMBER_ROLE } from "@/features/team-management/constants/teamMemberRoles";
import type { TeamMember, CreateTeamMemberInput } from "@/features/team-management/types/types";
import type { TeamMemberFormValues } from "@/features/team-management/types/teamMemberForm";

export const emptyTeamMemberFormValues = (): TeamMemberFormValues => ({
  memberName: "",
  email: "",
  mobileNumber: "",
  teamRole: DEFAULT_TEAM_MEMBER_ROLE,
  onLeave: false,
});

export function teamMemberToFormValues(member: TeamMember): TeamMemberFormValues {
  return {
    memberName: member.member_name,
    email: member.email,
    mobileNumber: member.mobile_number ?? "",
    teamRole: member.team_role,
    onLeave: member.on_leave,
  };
}

export function validateTeamMemberForm(values: TeamMemberFormValues): string | null {
  if (!values.memberName.trim()) {
    return "Name is required.";
  }

  if (!values.email.trim()) {
    return "Email is required.";
  }

  return null;
}

export function toTeamMemberInput(values: TeamMemberFormValues): CreateTeamMemberInput {
  return {
    memberName: values.memberName.trim(),
    email: values.email.trim(),
    mobileNumber: values.mobileNumber.trim() || null,
    teamRole: values.teamRole,
    onLeave: values.onLeave,
  };
}
