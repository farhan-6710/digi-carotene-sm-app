import { istDateString } from "@/utils/leads/istDate";
import { formatIstDate } from "@/utils/leads/leadFormats";
import { addDays } from "@/utils/shared/isoDay";
import { keepTimeTogether } from "@/utils/shared/keepTimeTogether";

// Where a meeting belongs: "past" when it is done, else "upcoming" from today on, else "no_result"
export function whenOfMeeting(meeting, today) {
  if (meeting.status === "completed") return "past";
  return meeting.from_date >= today ? "upcoming" : "no_result";
}

// "Today", "Tomorrow" or "3 Dec 2026"
export function meetingDayText(date, today = istDateString()) {
  if (date === today) return "Today";
  if (date === addDays(today, 1)) return "Tomorrow";
  return formatIstDate(`${date}T12:00:00+05:30`);
}

// "3:00 PM – 3:30 PM". On a narrow screen it breaks only after the dash
export const meetingTimeText = (meeting) => keepTimeTogether(`${meeting.from_time}\u00a0– ${meeting.to_time}`);
