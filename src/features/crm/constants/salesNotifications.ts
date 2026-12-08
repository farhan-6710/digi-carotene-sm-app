import type { SalesNotificationToggle } from "@/features/crm/types/settingsTypes";

export const SALES_NOTIFICATION_TOGGLES: SalesNotificationToggle[] = [
  {
    key: "follow_up_reminders",
    label: "Follow-up reminders",
    description: "In-app notification when one of your follow-ups or activity reminders is due.",
  },
  {
    key: "overdue_digest",
    label: "Daily overdue digest",
    description: "A 10:00 IST summary of your overdue follow-ups.",
  },
  {
    key: "new_lead_assigned",
    label: "New lead assigned",
    description: "Notify me when a lead is assigned to me.",
  },
  {
    key: "email_reminders",
    label: "Email reminders",
    description: "Also send follow-up and activity reminders to my email.",
  },
];
