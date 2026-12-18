import type { LeadStage } from "@/features/crm/types/types";
import type { MyDayFollowUp, MyDayMeeting, MyDayNewLead } from "@/features/crm/types/timelineTypes";

/** One line in a CRM Today section. */
export type MyDayRow = {
  id: string;
  leadId: string;
  name: string;
  phone: string | null;
  stage?: LeadStage;
  meta: string;
  /** The follow-up's own note. */
  note?: string | null;
  overdue?: boolean;
  onLog?: () => void;
  onReschedule?: () => void;
  /** Primary button label when `onLog` is set (default "Log outcome"). */
  logLabel?: string;
};

export type MyDaySectionId = "overdue" | "meetings" | "dueToday" | "newLeads";

export type MyDaySectionData = {
  id: MyDaySectionId;
  title: string;
  rows: MyDayRow[];
  empty: string;
};

export type MyDaySectionsProps = {
  overdue: MyDayFollowUp[];
  dueToday: MyDayFollowUp[];
  newLeads: MyDayNewLead[];
  meetings: MyDayMeeting[];
  onLog: (row: MyDayFollowUp | MyDayMeeting) => void;
  onLogNew: (lead: MyDayNewLead) => void;
  onReschedule: (row: MyDayFollowUp) => void;
};

export type MyDayRowItemProps = {
  row: MyDayRow;
};
