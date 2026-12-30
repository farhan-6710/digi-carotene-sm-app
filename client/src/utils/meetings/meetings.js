import { istDateString, istDueAt } from "@/utils/leads/istDate";
import { formatIstDate } from "@/utils/leads/leadFormats";
import { addDays } from "@/utils/shared/isoDay";
import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";

const startsAt = (meeting) => istDueAt({ date: meeting.from_date, time: meeting.from_time }).getTime();

// Where a meeting belongs: "past" when it is done, else "upcoming" from today on, else "no_result"
export function whenOfMeeting(meeting, today) {
  if (meeting.status === "completed") return "past";
  return meeting.from_date >= today ? "upcoming" : "no_result";
}

// The meetings of one view: the upcoming ones soonest first, the others latest first
export function meetingsOfView(meetings, when, today) {
  const direction = when === "upcoming" ? 1 : -1;
  return meetings
    .filter((meeting) => whenOfMeeting(meeting, today) === when)
    .sort((a, b) => direction * (startsAt(a) - startsAt(b)));
}

// Whether this member leads the meeting or comes along
export const isMeetingOf = (meeting, memberId) =>
  meeting.owner_id === memberId || meeting.attendee_ids.includes(memberId);

// "Today", "Tomorrow" or "3 Dec 2026"
export function meetingDayText(date, today = istDateString()) {
  if (date === today) return "Today";
  if (date === addDays(today, 1)) return "Tomorrow";
  return formatIstDate(`${date}T12:00:00+05:30`);
}

// "3:00 PM – 3:30 PM". On a narrow screen it breaks only after the dash
export const meetingTimeText = (meeting) => keepTimeTogether(`${meeting.from_time}\u00a0– ${meeting.to_time}`);
