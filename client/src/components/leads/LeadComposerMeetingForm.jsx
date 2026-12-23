import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LeadSelectField } from "@/components/leads/LeadSelectField";
import { PostDateTimePicker } from "@/components/posts/PostDateTimePicker";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { MultiSelect } from "@/components/shared/MultiSelect";
import { Button } from "@/components/ui/button";
import { VENUE_SELECT_OPTIONS } from "@/constants/crm/leadFormOptions";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { createLeadMeeting } from "@/services/crm/leadActivitiesService";
import { showMeetingSaved } from "@/utils/crm/showMeetingSaved";
import { fromPickerValue, quickPickValue, toPickerValue } from "@/utils/crm/leadFollowUpPickUtils";
import { showToast } from "@/utils/shared/showToast";

// Tomorrow from 11:00 to 11:30 AM in India
function defaultTimes() {
  const from = toPickerValue(quickPickValue("tomorrow"));
  return { from, to: { ...from, time: "11:30 AM" } };
}

// Plans a meeting with a lead and members of the team
export function LeadComposerMeetingForm({ leadId, defaultOwnerId }) {
  const queryClient = useQueryClient();
  const { ownerOptions, memberOptions } = useCrmMembers();
  const [title, setTitle] = useState("Discovery meeting");
  const [times, setTimes] = useState(defaultTimes);
  const [venue, setVenue] = useState("online");
  const [link, setLink] = useState("");
  const [attendeeIds, setAttendeeIds] = useState([]);
  const [ownerId, setOwnerId] = useState(defaultOwnerId);

  // Save the meeting using the leads API. The server then emails the attendees
  const meetingMutation = useMutation({
    mutationFn: () => {
      const from = fromPickerValue(times.from);
      const to = fromPickerValue(times.to);
      return createLeadMeeting(leadId, {
        title,
        from_date: from.date,
        from_time: from.time,
        to_date: to.date,
        to_time: to.time,
        venue,
        meeting_link: link,
        owner_id: ownerId || null,
        attendee_ids: attendeeIds,
      });
    },
    onSuccess: (invites) => {
      showMeetingSaved(attendeeIds.length > 0, invites);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      setAttendeeIds([]);
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = meetingMutation.isPending;

  return (
    <div className="space-y-3">
      <label className="block text-xs font-semibold text-muted-foreground">
        Title *
        <input value={title} onChange={(event) => setTitle(event.target.value)} disabled={isSaving} className={formFieldClassName} />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <PostDateTimePicker label="From (IST)" value={times.from} onChange={(from) => setTimes({ ...times, from })} required disabled={isSaving} />
        <PostDateTimePicker label="To (IST)" value={times.to} onChange={(to) => setTimes({ ...times, to })} required disabled={isSaving} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <LeadSelectField
          label="Venue"
          value={venue}
          onChange={(next) => next && setVenue(next)}
          options={VENUE_SELECT_OPTIONS}
          disabled={isSaving}
        />
        <label className="block text-xs font-semibold text-muted-foreground">
          Meeting link
          <input
            type="url"
            value={link}
            onChange={(event) => setLink(event.target.value)}
            placeholder="https://meet.google.com/…"
            disabled={isSaving}
            className={formFieldClassName}
          />
        </label>
        <LeadSelectField label="Assignee" value={ownerId} onChange={setOwnerId} options={ownerOptions} disabled={isSaving} />
      </div>
      <MultiSelect label="Attendees" value={attendeeIds} onChange={setAttendeeIds} options={memberOptions} placeholder="Pick team members" disabled={isSaving} />
      <div className="flex justify-end">
        <Button
          type="button"
          disabled={isSaving || !title.trim() || !times.from || !times.to}
          onClick={() => meetingMutation.mutate()}
        >
          {isSaving ? <LoadingSpinner size="sm" className="text-current" /> : null}
          Schedule meeting
        </Button>
      </div>
    </div>
  );
}
