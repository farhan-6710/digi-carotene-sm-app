import { LEAD_ACTIVITY_PRIORITY_LABELS, LEAD_MEETING_VENUE_LABELS } from "@/constants/crm/leadActivities";
import { istDueAt } from "@/utils/crm/istDateUtils";

const toRow = (kind, item, { date, time, hint }) => ({
  id: `${kind}-${item.id}`,
  kind,
  title: item.title,
  leadId: item.lead_id,
  leadName: item.lead?.name ?? "Lead",
  isOpen: item.status !== "completed",
  at: date ? istDueAt({ date, time: time ?? "" }).getTime() : 0,
  date,
  time,
  hint,
});

// One row for each task, meeting and call. The open ones come first, by day, then what is done, the latest first
export function buildActivityRows({ tasks, meetings, calls }) {
  const rows = [
    ...tasks.map((task) =>
      toRow("task", task, {
        date: task.eta_date,
        time: task.eta_time,
        hint: `${LEAD_ACTIVITY_PRIORITY_LABELS[task.priority]} priority`,
      }),
    ),
    ...meetings.map((meeting) =>
      toRow("meeting", meeting, {
        date: meeting.from_date,
        time: meeting.from_time,
        hint: LEAD_MEETING_VENUE_LABELS[meeting.venue],
      }),
    ),
    ...calls.map((call) =>
      toRow("call", call, { date: call.start_date, time: call.start_time, hint: `${call.duration_minutes} min` }),
    ),
  ];
  const open = rows.filter((row) => row.isOpen).sort((a, b) => a.at - b.at);
  const done = rows.filter((row) => !row.isOpen).sort((a, b) => b.at - a.at);
  return [...open, ...done];
}
