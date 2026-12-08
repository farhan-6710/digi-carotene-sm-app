import type { FollowUpQuickPick } from "@/features/crm/types/timelineTypes";

export const FOLLOW_UP_QUICK_PICKS: { id: FollowUpQuickPick; label: string }[] = [
  { id: "tomorrow", label: "Tomorrow" },
  { id: "in_3_days", label: "In 3 days" },
  { id: "next_monday", label: "Next Monday" },
];

export const DEFAULT_FOLLOW_UP_TIME = "11:00 AM";
