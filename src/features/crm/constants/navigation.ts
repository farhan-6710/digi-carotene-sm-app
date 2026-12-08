import { BarChart3, CalendarCheck, CalendarDays, Columns3, SlidersHorizontal, Users } from "lucide-react";

import type { ShellNavSubItem } from "@/shared/types/shell";
import {
  BOARD_PATH,
  CRM_OVERVIEW_PATH,
  CRM_SETTINGS_PATH,
  LEADS_MANAGEMENT_PATH,
  MEETINGS_PATH,
  TODAY_PATH,
} from "@/features/crm/constants/routes";

/** Order and labels shared by the CRM tab bar and the sidebar sub-items. */
export const CRM_TABS = [
  { label: "Today", to: TODAY_PATH, Icon: CalendarCheck, description: "Who to talk to today, and what is slipping." },
  { label: "Leads", to: LEADS_MANAGEMENT_PATH, Icon: Users, description: "Every opportunity in one place. Filters stay in the link, so views can be shared." },
  { label: "Board", to: BOARD_PATH, Icon: Columns3, description: "Drag a lead to move it to the next stage." },
  { label: "Meetings", to: MEETINGS_PATH, Icon: CalendarDays, description: "Calls and meetings booked on your leads." },
  { label: "Overview", to: CRM_OVERVIEW_PATH, Icon: BarChart3, description: "How the pipeline is doing, and where to act." },
  { label: "Settings", to: CRM_SETTINGS_PATH, Icon: SlidersHorizontal, description: "Shape the CRM around how you sell." },
];

/** Route `handle` that keeps the CRM header mounted while its tabs switch (see PageTransitionMain). */
export const CRM_TRANSITION_HANDLE = { transitionKey: "crm" };

export const crmNav: ShellNavSubItem[] = CRM_TABS.map(({ label, to }) => ({ label, to }));
