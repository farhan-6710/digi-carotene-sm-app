import type { ActivityBucket, ActivityGrain } from "@/features/crm/types/overviewTypes";

export const ACTIVITY_GRAINS: { value: ActivityGrain; label: string }[] = [
  { value: "day", label: "Daily" },
  { value: "week", label: "Weekly" },
  { value: "month", label: "Monthly" },
];

export const ACTIVITY_BUCKET_COUNT = 6;

export const ACTIVITY_COLUMNS: { key: Exclude<keyof ActivityBucket, "label">; label: string }[] = [
  { key: "newLeads", label: "New leads" },
  { key: "calls", label: "Calls" },
  { key: "meetings", label: "Meetings done" },
  { key: "proposals", label: "Proposals sent" },
  { key: "won", label: "Won" },
  { key: "lost", label: "Lost" },
];
