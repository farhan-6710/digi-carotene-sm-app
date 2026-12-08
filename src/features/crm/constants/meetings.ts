import type { MeetingsWhen } from "@/features/crm/types/meetingsTypes";

export const MEETINGS_WHEN_PARAM = "when";
export const MEETINGS_MINE_PARAM = "mine";

export const MEETINGS_WHEN_OPTIONS: { value: MeetingsWhen; label: string }[] = [
  { value: "upcoming", label: "Upcoming" },
  { value: "past", label: "Past" },
];
