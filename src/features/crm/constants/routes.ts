export const CRM_BASE_PATH = "/team-portal/crm";
export const LEADS_MANAGEMENT_PATH = `${CRM_BASE_PATH}/leads`;
export const WON_LEADS_PATH = `${CRM_BASE_PATH}/won`;
export const MY_DAY_PATH = `${CRM_BASE_PATH}/my-day`;
/** Old "Contact" page — redirects to Won. */
export const CONTACT_MANAGEMENT_PATH = `${CRM_BASE_PATH}/contact`;

export function buildLeadDetailPath(leadId: string): string {
  return `${LEADS_MANAGEMENT_PATH}/${leadId}`;
}
