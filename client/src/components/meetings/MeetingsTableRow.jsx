import { MeetingActions } from "@/components/meetings/MeetingActions";
import { LeadStageLabel } from "@/components/leads/LeadStageLabel";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { LEAD_MEETING_VENUE_LABELS } from "@/constants/leads/leadActivities";
import { MEETINGS_TABLE } from "@/constants/meetings/meetings";
import { buildLeadDetailPath } from "@/constants/routes/crmRoutes";
import { cn } from "@/lib/utils";
import { meetingDayText, meetingTimeText } from "@/utils/meetings/meetings";
import { stopRowClick } from "@/utils/shared/stopRowClick";

// One meeting: when, with whom, where, and its result once it is done. On a phone the title and the result have their own
// line, "More" stands next to the day and the other button below everything
export function MeetingsTableRow({ meeting, leaderName, onOpen }) {
  const venue = LEAD_MEETING_VENUE_LABELS[meeting.venue];
  const guests = meeting.attendee_ids.length;

  return (
    <DataTableRow
      to={buildLeadDetailPath(meeting.lead_id)}
      className={cn("grid items-center gap-4 px-4 py-3 sm:px-5", MEETINGS_TABLE.gridClass)}
    >
      <div>
        <span className="block font-semibold">{meetingDayText(meeting.from_date)}</span>
        <span className="block text-xs font-normal text-muted-foreground">
          {meetingTimeText(meeting)}
        </span>
      </div>
      <div>
        <span className="block font-semibold [overflow-wrap:anywhere]">{meeting.lead?.name ?? "Lead"}</span>
        {meeting.lead ? <LeadStageLabel stage={meeting.lead.stage} /> : null}
      </div>
      <div className="max-md:order-1! max-md:basis-full!">
        <span className="block">{meeting.title}</span>
        <span className="block text-xs text-muted-foreground">{venue}</span>
        {meeting.description ? (
          <span className="mt-1 line-clamp-4 md:line-clamp-2" title={meeting.description}>
            {meeting.description}
          </span>
        ) : null}
      </div>
      <div>
        {leaderName}
        {guests > 0 ? <span className="block text-xs text-muted-foreground">and {guests} more</span> : null}
      </div>
      <div className="max-md:contents!" onClick={stopRowClick}>
        <MeetingActions meeting={meeting} onOpen={(form) => onOpen({ form, meeting })} />
      </div>
    </DataTableRow>
  );
}
