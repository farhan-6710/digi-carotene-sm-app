import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LeadSelectField } from "@/components/leads/LeadSelectField";
import { PostDateTimePicker } from "@/components/posts/PostDateTimePicker";
import { FormSheet } from "@/components/shared/FormSheet";
import { MultiSelect } from "@/components/shared/MultiSelect";
import { LEAD_FIELD_LABEL_CLASS, VENUE_SELECT_OPTIONS } from "@/constants/crm/leadFormOptions";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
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
export function LeadMeetingFormSheet({ lead, onClose }) {
  const queryClient = useQueryClient();
  const { teamMemberId } = useAuth();
  const { ownerOptions, memberOptions } = useCrmMembers();
  const [savedValues] = useState(() => ({
    title: "Discovery meeting",
    ...defaultTimes(),
    venue: "online",
    link: "",
    attendeeIds: [],
    ownerId: lead.owner_id ?? teamMemberId ?? "",
  }));
  const [values, setValues] = useState(savedValues);
  const changeField = (field, value) => setValues((current) => ({ ...current, [field]: value }));
  const { title, from, to, venue, link, attendeeIds, ownerId } = values;

  // Save the meeting using the leads API. The server then emails the attendees
  const meetingMutation = useMutation({
    mutationFn: () => {
      const start = fromPickerValue(from);
      const end = fromPickerValue(to);
      return createLeadMeeting(lead.id, {
        title,
        from_date: start.date,
        from_time: start.time,
        to_date: end.date,
        to_time: end.time,
        venue,
        meeting_link: link,
        owner_id: ownerId || null,
        attendee_ids: attendeeIds,
      });
    },
    onSuccess: (invites) => {
      showMeetingSaved(attendeeIds.length > 0, invites);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      onClose();
    },
    onError: (error) => showToast("error", error.message),
  });
  const isSaving = meetingMutation.isPending;

  return (
    <FormSheet
      title="Plan a meeting"
      description={lead.name}
      hasUnsavedChanges={JSON.stringify(values) !== JSON.stringify(savedValues)}
      isSaving={isSaving}
      canSave={Boolean(title.trim() && from && to)}
      saveLabel="Plan meeting"
      onSave={() => meetingMutation.mutate()}
      onClose={onClose}
    >
      <label className={LEAD_FIELD_LABEL_CLASS}>
        Title *
        <input value={title} onChange={(event) => changeField("title", event.target.value)} disabled={isSaving} className={formFieldClassName} />
      </label>
      <PostDateTimePicker label="From (IST)" value={from} onChange={(next) => changeField("from", next)} required disabled={isSaving} />
      <PostDateTimePicker label="To (IST)" value={to} onChange={(next) => changeField("to", next)} required disabled={isSaving} />
      <LeadSelectField
        label="Where"
        value={venue}
        onChange={(next) => next && changeField("venue", next)}
        options={VENUE_SELECT_OPTIONS}
        disabled={isSaving}
      />
      <label className={LEAD_FIELD_LABEL_CLASS}>
        Meeting link
        <input
          type="url"
          value={link}
          onChange={(event) => changeField("link", event.target.value)}
          placeholder="https://meet.google.com/…"
          disabled={isSaving}
          className={formFieldClassName}
        />
      </label>
      <MultiSelect
        label="Team members who come along (they get an email)"
        value={attendeeIds}
        onChange={(next) => changeField("attendeeIds", next)}
        options={memberOptions}
        placeholder="Pick team members"
        disabled={isSaving}
      />
      <LeadSelectField
        label="Who leads it"
        value={ownerId}
        onChange={(next) => changeField("ownerId", next)}
        options={ownerOptions}
        disabled={isSaving}
      />
    </FormSheet>
  );
}
