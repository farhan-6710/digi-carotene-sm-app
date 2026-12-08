import { Link } from "react-router";

import { LeadWinProgress } from "@/features/crm/components/LeadWinProgress";
import { LEAD_ACTIVITY_STATUS_LABELS } from "@/features/crm/constants/leadActivityStatuses";
import { LEAD_MEETING_VENUE_LABELS } from "@/features/crm/constants/leadMeetingVenues";
import { buildLeadDetailPath } from "@/features/crm/constants/routes";
import type { MeetingDayListProps } from "@/features/crm/types/meetingsTypes";
import { formatIstDate } from "@/features/crm/utils/istDateUtils";

export function MeetingDayList({ day, memberName }: MeetingDayListProps) {
  return (
    <section className="space-y-2">
      <h2 className="text-sm font-semibold">{formatIstDate(`${day.date}T12:00:00+05:30`)}</h2>
      <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
        {day.meetings.map((meeting) => (
          <li key={meeting.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
            <div className="min-w-0">
              <Link to={buildLeadDetailPath(meeting.lead_id)} className="font-medium hover:underline">
                {meeting.lead?.name ?? "Lead"}
              </Link>
              <p className="text-sm text-muted-foreground">
                {[
                  meeting.title,
                  `${meeting.from_time} – ${meeting.to_time}`,
                  LEAD_MEETING_VENUE_LABELS[meeting.venue],
                  memberName(meeting.owner_id),
                  LEAD_ACTIVITY_STATUS_LABELS[meeting.status],
                ].join(" · ")}
              </p>
              {meeting.lead ? <LeadWinProgress stage={meeting.lead.stage} className="mt-1 w-40" /> : null}
            </div>
            {meeting.meeting_link?.startsWith("https://") ? (
              <a href={meeting.meeting_link} target="_blank" rel="noreferrer" className="text-sm text-primary hover:underline">
                Join
              </a>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
