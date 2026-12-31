import { BASE, REQUEST_TYPE } from "@/constants/apiBase";

// Addresses for the CRM
export const CRM_API = {
  // The settings, which come with the values of all picklists
  GET_CRM_SETTINGS: { url: `${BASE}/crm-settings`, type: REQUEST_TYPE.GET },
  UPDATE_CRM_SETTINGS: { url: `${BASE}/crm-settings`, type: REQUEST_TYPE.PUT },
  CREATE_FORM_LINK: { url: `${BASE}/crm-settings/form-link`, type: REQUEST_TYPE.POST },
  CREATE_PICKLIST_ITEM: { url: `${BASE}/crm-picklists`, type: REQUEST_TYPE.POST },
  UPDATE_PICKLIST_ITEM: { url: `${BASE}/crm-picklists`, type: REQUEST_TYPE.PUT },
  UPDATE_PICKLIST_ORDER: { url: `${BASE}/crm-picklists/order`, type: REQUEST_TYPE.PUT },

  // The rules that give new leads an owner
  GET_ASSIGNMENT_RULES: { url: `${BASE}/assignment-rules`, type: REQUEST_TYPE.GET },
  CREATE_ASSIGNMENT_RULE: { url: `${BASE}/assignment-rules`, type: REQUEST_TYPE.POST },
  UPDATE_ASSIGNMENT_RULE: { url: `${BASE}/assignment-rules`, type: REQUEST_TYPE.PUT },
  UPDATE_ASSIGNMENT_RULE_ORDER: { url: `${BASE}/assignment-rules/order`, type: REQUEST_TYPE.PUT },
  UPDATE_ASSIGNMENT_RULE_STATUS: { url: `${BASE}/assignment-rules`, type: REQUEST_TYPE.PUT },
  DELETE_ASSIGNMENT_RULE: { url: `${BASE}/assignment-rules`, type: REQUEST_TYPE.DELETE },

  // The signed-in member's own preferences
  GET_CRM_PREFERENCES: { url: `${BASE}/crm-preferences`, type: REQUEST_TYPE.GET },
  UPDATE_CRM_PREFERENCES: { url: `${BASE}/crm-preferences`, type: REQUEST_TYPE.PUT },

  // Leads. One lead is at /leads/:id, with its stage at /stage, its owner at /owner and the own star at /star
  GET_LEADS: { url: `${BASE}/leads`, type: REQUEST_TYPE.GET },
  GET_LEAD: { url: `${BASE}/leads`, type: REQUEST_TYPE.GET },
  GET_LEAD_HISTORY: { url: `${BASE}/leads`, type: REQUEST_TYPE.GET },
  CREATE_LEAD: { url: `${BASE}/leads`, type: REQUEST_TYPE.POST },
  UPDATE_LEAD: { url: `${BASE}/leads`, type: REQUEST_TYPE.PUT },
  UPDATE_LEAD_STAGE: { url: `${BASE}/leads`, type: REQUEST_TYPE.PUT },
  UPDATE_LEAD_OWNER: { url: `${BASE}/leads`, type: REQUEST_TYPE.PUT },
  UPDATE_LEAD_STAR: { url: `${BASE}/leads`, type: REQUEST_TYPE.PUT },
  UPDATE_LEADS_IN_BULK: { url: `${BASE}/leads/bulk`, type: REQUEST_TYPE.PUT },
  FIND_LEAD_DUPLICATES: { url: `${BASE}/leads/duplicates`, type: REQUEST_TYPE.POST },
  MERGE_LEADS: { url: `${BASE}/leads/merge`, type: REQUEST_TYPE.POST },
  IMPORT_LEADS: { url: `${BASE}/leads/import`, type: REQUEST_TYPE.POST },
  SAVE_IMPORT_LOG: { url: `${BASE}/leads/import/log`, type: REQUEST_TYPE.POST },
  EXPORT_LEADS: { url: `${BASE}/leads/exports`, type: REQUEST_TYPE.POST },

  // Turning a lead into a client: /leads/:id/matching-clients and /leads/:id/client
  GET_MATCHING_CLIENTS: { url: `${BASE}/leads`, type: REQUEST_TYPE.GET },
  CONVERT_LEAD: { url: `${BASE}/leads`, type: REQUEST_TYPE.POST },

  // What happens on a lead. New ones go to /leads/:id/notes, /calls, /meetings and /tasks
  CREATE_LEAD_NOTE: { url: `${BASE}/leads`, type: REQUEST_TYPE.POST },
  CREATE_LEAD_CALL: { url: `${BASE}/leads`, type: REQUEST_TYPE.POST },
  CREATE_LEAD_MEETING: { url: `${BASE}/leads`, type: REQUEST_TYPE.POST },
  CREATE_LEAD_TASK: { url: `${BASE}/leads`, type: REQUEST_TYPE.POST },
  UPDATE_NEXT_FOLLOW_UP: { url: `${BASE}/leads`, type: REQUEST_TYPE.PUT },
  RESCHEDULE_FOLLOW_UP: { url: `${BASE}/lead-follow-ups`, type: REQUEST_TYPE.PUT },
  UPDATE_LEAD_NOTE: { url: `${BASE}/lead-notes`, type: REQUEST_TYPE.PUT },
  DELETE_LEAD_NOTE: { url: `${BASE}/lead-notes`, type: REQUEST_TYPE.DELETE },
  GET_LEAD_ACTIVITIES: { url: `${BASE}/lead-activities`, type: REQUEST_TYPE.GET },
  UPDATE_LEAD_ACTIVITY_STATUS: { url: `${BASE}/lead-activities`, type: REQUEST_TYPE.PUT },
  DELETE_LEAD_ACTIVITY: { url: `${BASE}/lead-activities`, type: REQUEST_TYPE.DELETE },
  GET_LEAD_MEETINGS: { url: `${BASE}/lead-meetings`, type: REQUEST_TYPE.GET },
  UPDATE_LEAD_MEETING: { url: `${BASE}/lead-meetings`, type: REQUEST_TYPE.PUT },

  // The signed-in member's own saved views of the lead list
  GET_LEAD_SAVED_VIEWS: { url: `${BASE}/lead-saved-views`, type: REQUEST_TYPE.GET },
  CREATE_LEAD_SAVED_VIEW: { url: `${BASE}/lead-saved-views`, type: REQUEST_TYPE.POST },
  DELETE_LEAD_SAVED_VIEW: { url: `${BASE}/lead-saved-views`, type: REQUEST_TYPE.DELETE },

  // Numbers, history and the work of one day
  GET_FOLLOW_UPS: { url: `${BASE}/lead-follow-ups`, type: REQUEST_TYPE.GET },
  GET_SALES_REPORT: { url: `${BASE}/sales-report`, type: REQUEST_TYPE.GET },
  GET_LEAD_COUNTS: { url: `${BASE}/leads/counts`, type: REQUEST_TYPE.GET },
  GET_OVERDUE_FOLLOW_UPS_COUNT: { url: `${BASE}/leads/overdue-follow-ups/count`, type: REQUEST_TYPE.GET },
  GET_AUDIT_LOG: { url: `${BASE}/audit-log`, type: REQUEST_TYPE.GET },
};
