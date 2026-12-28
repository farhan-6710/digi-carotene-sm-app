import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { LeadSelectField } from "@/components/leads/LeadSelectField";
import { PostDateTimePicker } from "@/components/posts/PostDateTimePicker";
import { FormSheet } from "@/components/shared/FormSheet";
import { MultiSelect } from "@/components/shared/MultiSelect";
import { LEAD_FIELD_LABEL_CLASS, VENUE_SELECT_OPTIONS } from "@/constants/crm/leadFormOptions";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { usePermission } from "@/hooks/shared/usePermission";
import { createLeadMeeting, updateLeadMeeting } from "@/services/crm/leadMeetingsService";
import { fetchLeads } from "@/services/crm/leadsService";
import { toMeetingFormValues, toMeetingRequest } from "@/utils/crm/meetingFormUtils";
import { showMeetingSaved } from "@/utils/crm/showMeetingSaved";
import { showToast } from "@/utils/shared/showToast";

// Plans a meeting with a lead and members of the team, or changes one. Without a lead the user picks it here
export function LeadMeetingFormSheet({ lead, meeting, onClose }) {
  const queryClient = useQueryClient();
  const { teamMemberId } = useAuth();
  const { can } = usePermission();
  const { ownerOptions, memberOptions } = useCrmMembers();
  const [savedValues] = useState(() => toMeetingFormValues({ lead, meeting, teamMemberId }));
  const [values, setValues] = useState(savedValues);
  const changeField = (field, value) => setValues((current) => ({ ...current, [field]: value }));
  const { leadId, title, from, to, venue, link, attendeeIds, ownerId } = values;

  // Fetch the leads to pick from
  const leadsQuery = useQuery({ queryKey: QUERY_KEYS.LEADS_LIST, queryFn: fetchLeads, enabled: !lead });
  const leads = (leadsQuery.data ?? []).filter((item) => !item.converted_client_id && can("leads.update", item));
  const leadOptions = leads.map((item) => ({ value: item.id, label: [item.name, item.company].filter(Boolean).join(", ") }));

  // The owner of the picked lead leads the meeting, unless somebody else is chosen after that
  const pickLead = (id) => {
    const owner = leads.find((item) => item.id === id)?.owner_id;
    setValues((current) => ({ ...current, leadId: id, ownerId: owner ?? current.ownerId }));
  };

  // Save the meeting using the leads API or the lead meetings API. The server then emails the attendees
  const meetingMutation = useMutation({
    mutationFn: () =>
      meeting ? updateLeadMeeting(meeting.id, toMeetingRequest(values)) : createLeadMeeting(leadId, toMeetingRequest(values)),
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
      title={meeting ? "Change meeting" : "Plan meeting"}
      description={lead?.name}
      hasUnsavedChanges={JSON.stringify(values) !== JSON.stringify(savedValues)}
      isSaving={isSaving}
      canSave={Boolean(leadId && title.trim() && from && to)}
      saveLabel={meeting ? "Save meeting" : "Plan meeting"}
      onSave={() => meetingMutation.mutate()}
      onClose={onClose}
    >
      {lead ? null : (
        <LeadSelectField
          label="Lead *"
          value={leadId}
          onChange={(next) => next && pickLead(next)}
          options={leadOptions}
          placeholder={leadsQuery.isError ? "The leads did not load" : undefined}
          disabled={isSaving}
        />
      )}
      <label className={LEAD_FIELD_LABEL_CLASS}>
        Title *
        <input value={title} onChange={(event) => changeField("title", event.target.value)} disabled={isSaving} className={formFieldClassName} />
      </label>
      <PostDateTimePicker label="From (IST)" value={from} onChange={(next) => changeField("from", next)} required disabled={isSaving} />
      <PostDateTimePicker label="To (IST)" value={to} onChange={(next) => changeField("to", next)} required disabled={isSaving} />
      <LeadSelectField
        label="Location"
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
      <div className="space-y-2">
        <MultiSelect
          label="Attendees"
          value={attendeeIds}
          onChange={(next) => changeField("attendeeIds", next)}
          options={memberOptions}
          placeholder="Pick team members"
          disabled={isSaving}
        />
        <p className="text-xs text-muted-foreground">They get an email{meeting ? " about the change" : ""}.</p>
      </div>
      <LeadSelectField
        label="Host"
        value={ownerId}
        onChange={(next) => next && changeField("ownerId", next)}
        options={ownerOptions}
        disabled={isSaving}
      />
    </FormSheet>
  );
}
