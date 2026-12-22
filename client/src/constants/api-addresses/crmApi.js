import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// Addresses for the CRM
export const CRM_API = {
  // The settings, which come with the values of all picklists
  GET_CRM_SETTINGS: { url: `${BASE}/crm-settings`, type: REQUEST_TYPE.GET },
  UPDATE_CRM_SETTINGS: { url: `${BASE}/crm-settings`, type: REQUEST_TYPE.PUT },
  CREATE_PICKLIST_ITEM: { url: `${BASE}/crm-picklists`, type: REQUEST_TYPE.POST },
  UPDATE_PICKLIST_ITEM: { url: `${BASE}/crm-picklists`, type: REQUEST_TYPE.PUT },
  UPDATE_PICKLIST_ORDER: { url: `${BASE}/crm-picklists/order`, type: REQUEST_TYPE.PUT },

  // The rules that give new leads an owner
  GET_ASSIGNMENT_RULES: { url: `${BASE}/assignment-rules`, type: REQUEST_TYPE.GET },
  CREATE_ASSIGNMENT_RULE: { url: `${BASE}/assignment-rules`, type: REQUEST_TYPE.POST },
  UPDATE_ASSIGNMENT_RULE: { url: `${BASE}/assignment-rules`, type: REQUEST_TYPE.PUT },
  UPDATE_ASSIGNMENT_RULE_STATUS: { url: `${BASE}/assignment-rules`, type: REQUEST_TYPE.PUT },
  DELETE_ASSIGNMENT_RULE: { url: `${BASE}/assignment-rules`, type: REQUEST_TYPE.DELETE },

  // The signed-in member's own preferences
  GET_CRM_PREFERENCES: { url: `${BASE}/crm-preferences`, type: REQUEST_TYPE.GET },
  UPDATE_CRM_PREFERENCES: { url: `${BASE}/crm-preferences`, type: REQUEST_TYPE.PUT },

  // Leads. One lead is at /leads/:id, with its stage at /stage and its owner at /owner
  GET_LEADS: { url: `${BASE}/leads`, type: REQUEST_TYPE.GET },
  CREATE_LEAD: { url: `${BASE}/leads`, type: REQUEST_TYPE.POST },
  UPDATE_LEAD: { url: `${BASE}/leads`, type: REQUEST_TYPE.PUT },
  UPDATE_LEAD_STAGE: { url: `${BASE}/leads`, type: REQUEST_TYPE.PUT },
  UPDATE_LEAD_OWNER: { url: `${BASE}/leads`, type: REQUEST_TYPE.PUT },
  UPDATE_LEADS_IN_BULK: { url: `${BASE}/leads/bulk`, type: REQUEST_TYPE.PUT },
  FIND_LEAD_DUPLICATES: { url: `${BASE}/leads/duplicates`, type: REQUEST_TYPE.POST },
  MERGE_LEADS: { url: `${BASE}/leads/merge`, type: REQUEST_TYPE.POST },
  IMPORT_LEADS: { url: `${BASE}/leads/import`, type: REQUEST_TYPE.POST },
  SAVE_IMPORT_LOG: { url: `${BASE}/leads/import/log`, type: REQUEST_TYPE.POST },
  EXPORT_LEADS: { url: `${BASE}/leads/exports`, type: REQUEST_TYPE.POST },

  // The signed-in member's own saved views of the lead list
  GET_SAVED_VIEWS: { url: `${BASE}/crm-saved-views`, type: REQUEST_TYPE.GET },
  CREATE_SAVED_VIEW: { url: `${BASE}/crm-saved-views`, type: REQUEST_TYPE.POST },
  DELETE_SAVED_VIEW: { url: `${BASE}/crm-saved-views`, type: REQUEST_TYPE.DELETE },

  // Numbers and history
  GET_SALES_OVERVIEW: { url: `${BASE}/sales-overview`, type: REQUEST_TYPE.GET },
  GET_LEAD_COUNTS: { url: `${BASE}/leads/counts`, type: REQUEST_TYPE.GET },
  GET_OVERDUE_FOLLOW_UPS_COUNT: { url: `${BASE}/leads/overdue-follow-ups/count`, type: REQUEST_TYPE.GET },
  GET_AUDIT_LOG: { url: `${BASE}/audit-log`, type: REQUEST_TYPE.GET },
};
