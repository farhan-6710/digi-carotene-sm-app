import { LEAD_STATUS_STAGES } from "@/constants/leads/leadStages";

const OPEN_STAGE_PARAM = LEAD_STATUS_STAGES.active.join(",");

// The views that everybody has
export const READY_MADE_LEAD_VIEWS = [
  { id: "my_open", name: "My open leads", query: `owner=me&stage=${OPEN_STAGE_PARAM}` },
  { id: "new", name: "New, not contacted yet", query: "stage=new" },
  { id: "overdue", name: "Late follow-ups", query: "followUp=overdue&sort=next_follow_up&dir=asc" },
  { id: "won_month", name: "Won this month", query: "stage=won&moved=this_month" },
  { id: "lost", name: "Lost and junk", query: "stage=lost,junk" },
];
