import { DEFAULT_TEAM_MEMBER_ROLE } from "@/features/team-management/constants/teamMemberRoles";

export const emptyTeamMemberFormValues = () => ({
  memberName: "",
  email: "",
  mobileNumber: "",
  teamRole: DEFAULT_TEAM_MEMBER_ROLE,
  onLeave: false,
});

export function teamMemberToFormValues(member) {
  return {
    memberName: member.member_name,
    email: member.email,
    mobileNumber: member.mobile_number ?? "",
    teamRole: member.team_role,
    onLeave: member.on_leave,
  };
}

export function validateTeamMemberForm(values) {
  if (!values.memberName.trim()) {
    return "Name is required.";
  }

  if (!values.email.trim()) {
    return "Email is required.";
  }

  return null;
}

export function toTeamMemberInput(values) {
  return {
    memberName: values.memberName.trim(),
    email: values.email.trim(),
    mobileNumber: values.mobileNumber.trim() || null,
    teamRole: values.teamRole,
    onLeave: values.onLeave,
  };
}
