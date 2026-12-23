import { TEAM_PORTAL_BASE_PATH } from "@/constants/routes/portalRoutes";

export const PLANS_PATH = `${TEAM_PORTAL_BASE_PATH}/plans`;
export const PLANS_CLIENT_PARAM = "client";
export const PLANS_ALL_CLIENTS = "all";


// Only the plans that wait for the person looking: ?show=approve or ?show=rejected
export const PLANS_SHOW_PARAM = "show";
export const PLANS_SHOW_OPTIONS = [
  { value: "all", label: "All plans" },
  { value: "approve", label: "To approve" },
  { value: "rejected", label: "With rejected contents" },
];
export const PLANS_TO_APPROVE_PATH = `${PLANS_PATH}?${PLANS_SHOW_PARAM}=approve`;
export const REJECTED_PLANS_PATH = `${PLANS_PATH}?${PLANS_SHOW_PARAM}=rejected`;

export function buildProductionPlanDetailPath(planId) {
  return `${PLANS_PATH}/${planId}`;
}
