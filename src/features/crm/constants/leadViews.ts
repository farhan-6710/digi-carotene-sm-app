import type { LeadSystemView } from "@/features/crm/types/leadListTypes";
import type { CrmUserPreferences } from "@/features/crm/types/settingsTypes";

const OPEN_STAGE_PARAM = "new,attempting,contacted,nurture,qualified,meeting,proposal_sent,negotiation";

export const LEAD_SYSTEM_VIEWS: LeadSystemView[] = [
  { id: "my_open", name: "My open leads", query: `owner=me&stage=${OPEN_STAGE_PARAM}` },
  { id: "new", name: "New (uncontacted)", query: "stage=new" },
  { id: "overdue", name: "Overdue follow-ups", query: "followUp=overdue&sort=next_follow_up&dir=asc" },
  { id: "won_month", name: "Won this month", query: "stage=won&moved=this_month" },
];

export const LEADS_DELETED_RESTORE_DAYS = 30;

/** Matches the column defaults in migration 104 (used before the user has a row). */
export const DEFAULT_CRM_USER_PREFERENCES: CrmUserPreferences = {
  lead_columns: [],
  leads_view: "list",
  follow_up_reminders: true,
  overdue_digest: true,
  new_lead_assigned: true,
  email_reminders: false,
};
