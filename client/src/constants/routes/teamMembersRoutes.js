import { TEAM_PORTAL_BASE_PATH } from "@/constants/routes/portalRoutes";

export const TEAM_PATH = `${TEAM_PORTAL_BASE_PATH}/team`;

export function buildTeamMemberDetailPath(memberId) {
  return `${TEAM_PATH}/${memberId}`;
}
