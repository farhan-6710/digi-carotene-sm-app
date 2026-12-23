import { fromPickerValue, quickPickValue, toPickerValue } from "@/utils/crm/leadFollowUpPickUtils";

// What the meeting form starts with: the saved meeting, or tomorrow from 11:00 to 11:30 AM in India
export function toMeetingFormValues({ lead, meeting, teamMemberId }) {
  if (meeting) {
    return {
      leadId: meeting.lead_id,
      title: meeting.title,
      from: toPickerValue({ date: meeting.from_date, time: meeting.from_time }),
      to: toPickerValue({ date: meeting.to_date, time: meeting.to_time }),
      venue: meeting.venue,
      link: meeting.meeting_link ?? "",
      attendeeIds: meeting.attendee_ids,
      ownerId: meeting.owner_id ?? "",
    };
  }
  const from = toPickerValue(quickPickValue("tomorrow"));
  return {
    leadId: lead?.id ?? "",
    title: "Discovery meeting",
    from,
    to: { ...from, time: "11:30 AM" },
    venue: "online",
    link: "",
    attendeeIds: [],
    ownerId: lead?.owner_id ?? teamMemberId ?? "",
  };
}

// The values of the form as the server wants them
export function toMeetingRequest({ title, from, to, venue, link, attendeeIds, ownerId }) {
  const start = fromPickerValue(from);
  const end = fromPickerValue(to);
  return {
    title,
    from_date: start.date,
    from_time: start.time,
    to_date: end.date,
    to_time: end.time,
    venue,
    meeting_link: link,
    owner_id: ownerId || null,
    attendee_ids: attendeeIds,
  };
}
