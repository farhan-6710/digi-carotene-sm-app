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
  { label: "Today", to: TODAY_PATH, Icon: CalendarCheck },
  { label: "Leads", to: LEADS_MANAGEMENT_PATH, Icon: Users },
  { label: "Board", to: BOARD_PATH, Icon: Columns3 },
  { label: "Meetings", to: MEETINGS_PATH, Icon: CalendarDays },
  { label: "Overview", to: CRM_OVERVIEW_PATH, Icon: BarChart3 },
  { label: "Settings", to: CRM_SETTINGS_PATH, Icon: SlidersHorizontal },
];

export const crmNav: ShellNavSubItem[] = CRM_TABS.map(({ label, to }) => ({ label, to }));
