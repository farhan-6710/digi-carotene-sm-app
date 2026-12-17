import type { SalesNotificationToggle } from "@/features/crm/types/settingsTypes";

/** Reminder and digest toggles were removed with PHP (docs/MEMORY.md). */
export const SALES_NOTIFICATION_TOGGLES: SalesNotificationToggle[] = [
  {
    key: "new_lead_assigned",
    label: "New lead assigned",
    description: "Notify me when a lead is assigned to me.",
  },
];
