import { TEAM_PORTAL_BASE_PATH } from "@/constants/routes/portalRoutes";

export const PLANS_PATH = `${TEAM_PORTAL_BASE_PATH}/plans`;
export const PLANS_CLIENT_PARAM = "client";
export const PLANS_ALL_CLIENTS = "all";

export function buildProductionPlanDetailPath(planId) {
  return `${PLANS_PATH}/${planId}`;
}
