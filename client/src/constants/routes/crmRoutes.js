import { TEAM_PORTAL_BASE_PATH } from "@/constants/routes/portalRoutes";

export const FOLLOW_UPS_PATH = `${TEAM_PORTAL_BASE_PATH}/follow-ups`;
export const FOLLOW_UPS_OWNER_PARAM = "owner";
export const ALL_FOLLOW_UPS_PATH = `${FOLLOW_UPS_PATH}?${FOLLOW_UPS_OWNER_PARAM}=all`;
export const LEADS_PATH = `${TEAM_PORTAL_BASE_PATH}/leads`;
export const LEADS_BOARD_PATH = `${LEADS_PATH}/board`;
export const WON_LEADS_PATH = `${LEADS_PATH}?stage=won`;
export const MEETINGS_PATH = `${TEAM_PORTAL_BASE_PATH}/meetings`;

export function buildLeadDetailPath(leadId) {
  return `${LEADS_PATH}/${leadId}`;
}
