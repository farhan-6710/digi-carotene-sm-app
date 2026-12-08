import type { MyDayMeeting } from "@/features/crm/types/timelineTypes";

export type MeetingsWhen = "upcoming" | "past";

export type MeetingDay = { date: string; meetings: MyDayMeeting[] };

export type MeetingDayListProps = {
  day: MeetingDay;
  memberName: (id: string | null) => string;
};
