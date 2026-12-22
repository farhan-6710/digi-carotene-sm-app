import { normalizeTeamMemberRole } from "@/features/team-management/constants/teamMemberRoles";
import { isPassedPostingTime } from "@/features/post-approvals/utils/postDateTimeUtils";

export function requiresBackdatedPostApproval(teamRole, postingDateTime) {
  if (normalizeTeamMemberRole(teamRole) !== "sm_executive") {
    return false;
  }

  return isPassedPostingTime(postingDateTime.date, postingDateTime.time);
}

export function canReviewPostApprovalRequest(teamRole, teamMemberId, projectManagerId) {
  const role = normalizeTeamMemberRole(teamRole);
  if (!teamMemberId || !role) {
    return false;
  }

  if (role === "admin") {
    return true;
  }

  return teamMemberId === projectManagerId;
}

export function canAccessApprovalsSection(teamRole, managesAnyProject) {
  const role = normalizeTeamMemberRole(teamRole);
  if (role === "admin") {
    return true;
  }

  return role === "manager" && managesAnyProject;
}
