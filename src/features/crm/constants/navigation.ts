import type { ShellNavSubItem } from "@/shared/types/components";

import {
  LEADS_MANAGEMENT_PATH,
  MY_DAY_PATH,
  WON_LEADS_PATH,
} from "@/features/crm/constants/routes";

export const crmNav: ShellNavSubItem[] = [
  { label: "My Day", to: MY_DAY_PATH },
  { label: "Leads Management", to: LEADS_MANAGEMENT_PATH },
  { label: "Won", to: WON_LEADS_PATH },
];
