import { LEAD_STATUS_STAGES } from "@/constants/crm/leadStages";

const OPEN_STAGE_PARAM = LEAD_STATUS_STAGES.active.join(",");

export const LEAD_SYSTEM_VIEWS = [
  { id: "my_open", name: "My open leads", query: `owner=me&stage=${OPEN_STAGE_PARAM}` },
  { id: "new", name: "New (uncontacted)", query: "stage=new" },
  { id: "overdue", name: "Overdue follow-ups", query: "followUp=overdue&sort=next_follow_up&dir=asc" },
  { id: "won_month", name: "Won this month", query: "stage=won&moved=this_month" },
];
