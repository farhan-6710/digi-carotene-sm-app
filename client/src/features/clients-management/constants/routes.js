export const CLIENTS_MANAGEMENT_PATH = "/team-portal/clients-management";

export function buildClientDetailPath(clientId) {
  return `${CLIENTS_MANAGEMENT_PATH}/${clientId}`;
}
