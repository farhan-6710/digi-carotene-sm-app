import { TEAM_PORTAL_BASE_PATH } from "@/constants/routes/portalRoutes";

export const CLIENTS_PATH = `${TEAM_PORTAL_BASE_PATH}/clients`;

export function buildClientDetailPath(clientId) {
  return `${CLIENTS_PATH}/${clientId}`;
}
