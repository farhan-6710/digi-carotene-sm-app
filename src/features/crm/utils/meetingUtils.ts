import type { MeetingDay, MeetingsWhen } from "@/features/crm/types/meetingsTypes";
import type { MyDayMeeting } from "@/features/crm/types/timelineTypes";
import { istDueAt } from "@/features/crm/utils/istDateUtils";

const startsAt = (meeting: MyDayMeeting) => istDueAt({ date: meeting.from_date, time: meeting.from_time }).getTime();

/**
 * Upcoming = not completed and dated today or later (soonest first).
 * Past = completed or dated before today (latest first). Grouped by day.
 */
export function meetingDays(
  meetings: MyDayMeeting[],
  when: MeetingsWhen,
  memberId: string | null,
  today: string,
): MeetingDay[] {
  const direction = when === "upcoming" ? 1 : -1;
  const matching = meetings
    .filter((meeting) => meeting.lead?.deleted_at == null)
    .filter((meeting) => !memberId || meeting.owner_id === memberId || meeting.attendee_ids.includes(memberId))
    .filter((meeting) => {
      const upcoming = meeting.status !== "completed" && meeting.from_date >= today;
      return when === "upcoming" ? upcoming : !upcoming;
    })
    .sort((a, b) => direction * (startsAt(a) - startsAt(b)));

  return matching.reduce<MeetingDay[]>((days, meeting) => {
    const last = days.at(-1);
    return last?.date === meeting.from_date
      ? [...days.slice(0, -1), { ...last, meetings: [...last.meetings, meeting] }]
      : [...days, { date: meeting.from_date, meetings: [meeting] }];
  }, []);
}
