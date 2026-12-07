import type { FollowUpQuickPick } from "@/features/crm/types/timelineTypes";

export const FOLLOW_UP_QUICK_PICKS: { id: FollowUpQuickPick; label: string }[] = [
  { id: "tomorrow", label: "Tomorrow 11 AM" },
  { id: "in_3_days", label: "In 3 days" },
  { id: "next_monday", label: "Next Monday" },
  { id: "custom", label: "Custom" },
];

export const DEFAULT_FOLLOW_UP_TIME = "11:00 AM";
