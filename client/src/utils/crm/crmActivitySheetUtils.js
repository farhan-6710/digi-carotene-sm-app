import { format } from "date-fns";

import {
  LEAD_ACTIVITY_PRIORITY_LABELS,
  LEAD_ACTIVITY_STATUS_LABELS,
} from "@/constants/crm/leadActivityStatuses";
import { LEAD_MEETING_VENUE_LABELS } from "@/constants/crm/leadMeetingVenues";
import { formatPostScheduleLabel } from "@/utils/posts/postScheduleUtils";
import { parseUrlDateParam } from "@/utils/shared/urlDateParams";

function dateTimeLabel(date, time) {
  const parsed = parseUrlDateParam(date);
  const trimmedTime = time?.trim() ?? "";
  if (!parsed) return trimmedTime ? `${date} · ${trimmedTime}` : date;
  if (!trimmedTime) return format(parsed, "MMMM do yyyy");
  return formatPostScheduleLabel(parsed.getFullYear(), parsed.getMonth() + 1, parsed.getDate(), trimmedTime);
}

const toRow = (kind, item, details) => ({
  id: `${kind}-${item.id}`,
  kind,
  title: item.title,
  leadId: item.lead_id,
  leadName: item.lead?.name ?? "Lead",
  isOpen: item.status !== "completed",
  meta: [...details, LEAD_ACTIVITY_STATUS_LABELS[item.status]].join(" · "),
});

/** One row for each task, meeting and call in the Work panel. */
export function buildCrmSheetActivities({ tasks, meetings, calls }) {
  return [
    ...tasks.map((task) =>
      toRow("task", task, [dateTimeLabel(task.eta_date, task.eta_time), LEAD_ACTIVITY_PRIORITY_LABELS[task.priority]]),
    ),
    ...meetings.map((meeting) =>
      toRow("meeting", meeting, [
        dateTimeLabel(meeting.from_date, meeting.from_time),
        LEAD_MEETING_VENUE_LABELS[meeting.venue],
      ]),
    ),
    ...calls.map((call) =>
      toRow("call", call, [dateTimeLabel(call.start_date, call.start_time), `${call.duration_minutes} min`]),
    ),
  ];
}
