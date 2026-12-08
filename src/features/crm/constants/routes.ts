export const CRM_BASE_PATH = "/team-portal/crm";
export const TODAY_PATH = `${CRM_BASE_PATH}/today`;
export const LEADS_MANAGEMENT_PATH = `${CRM_BASE_PATH}/leads`;
export const BOARD_PATH = `${CRM_BASE_PATH}/board`;
export const MEETINGS_PATH = `${CRM_BASE_PATH}/meetings`;
export const CRM_OVERVIEW_PATH = `${CRM_BASE_PATH}/overview`;
export const CRM_SETTINGS_PATH = `${CRM_BASE_PATH}/settings`;
export const WON_LEADS_PATH = `${LEADS_MANAGEMENT_PATH}?stage=won`;

export function buildLeadDetailPath(leadId: string): string {
  return `${LEADS_MANAGEMENT_PATH}/${leadId}`;
}
