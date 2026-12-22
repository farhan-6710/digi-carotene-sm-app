import {
  normalizeTeamMemberRole,
  DEFAULT_TEAM_MEMBER_ROLE,
} from "@/features/team-management/constants/teamMemberRoles";

export function mapDbRowToTeamMember(row) {
  const team_role = normalizeTeamMemberRole(row.team_role) ?? DEFAULT_TEAM_MEMBER_ROLE;

  return {
    id: row.id,
    member_name: row.member_name,
    email: row.email,
    mobile_number: row.mobile_number,
    team_role,
    on_leave: row.on_leave ?? false,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}
