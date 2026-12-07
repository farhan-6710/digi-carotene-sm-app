import { useState } from "react";

import { LeadSelectField } from "@/features/crm/components/LeadSelectField";
import { REMINDER_SELECT_OPTIONS, VENUE_SELECT_OPTIONS } from "@/features/crm/constants/leadFormOptions";
import type { LeadComposerMeetingFormProps } from "@/features/crm/types/timelineComponents";
import type { LeadMeetingVenue } from "@/features/crm/types/activityTypes";
import { defaultMeetingSlot, isValidUrl, reminderFromKey } from "@/features/crm/utils/leadComposerUtils";
import { fromPickerValue } from "@/features/crm/utils/leadFollowUpPickUtils";
import { PostDateTimePicker } from "@/features/posts-management/components/PostDateTimePicker";
import { formFieldClassName } from "@/shared/constants/formStyles";
import { Button } from "@/shared/ui/button";
import { MultiSelect } from "@/shared/components/MultiSelect";

/** Schedule a meeting; attendees get an .ics invite by email. */
export function LeadComposerMeetingForm({
  defaultOwnerId,
  ownerOptions,
  memberOptions,
  isSaving = false,
  onSubmit,
}: LeadComposerMeetingFormProps) {
  const [title, setTitle] = useState("Discovery meeting");
  const [slot, setSlot] = useState(defaultMeetingSlot);
  const [venue, setVenue] = useState<LeadMeetingVenue>("online");
  const [link, setLink] = useState("");
  const [attendeeIds, setAttendeeIds] = useState<string[]>([]);
  const [ownerId, setOwnerId] = useState(defaultOwnerId);
  const [reminder, setReminder] = useState("60");
  const linkError = link.trim() && !isValidUrl(link) ? "Enter a full link starting with https://" : null;

  const submit = async () => {
    const from = fromPickerValue(slot.from);
    const to = fromPickerValue(slot.to);
    if (!from || !to || linkError) return;
    const saved = await onSubmit({
      title,
      status: "pending",
      fromDate: from.date,
      fromTime: from.time,
      toDate: to.date,
      toTime: to.time,
      venue,
      ownerId: ownerId || null,
      attendeeIds,
      reminderMinutes: reminderFromKey(reminder),
      meetingLink: link.trim() || null,
    });
    if (saved) setAttendeeIds([]);
  };

  return (
    <div className="space-y-3">
      <label className="block text-xs font-semibold text-muted-foreground">
        Title *
        <input value={title} onChange={(event) => setTitle(event.target.value)} disabled={isSaving} className={formFieldClassName} />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <PostDateTimePicker label="From (IST)" value={slot.from} onChange={(from) => setSlot((s) => ({ ...s, from }))} required disabled={isSaving} />
        <PostDateTimePicker label="To (IST)" value={slot.to} onChange={(to) => setSlot((s) => ({ ...s, to }))} required disabled={isSaving} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <LeadSelectField
          label="Venue"
          value={venue}
          onChange={(next) => next && setVenue(next as LeadMeetingVenue)}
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
          {linkError ? <span className="mt-1 block font-normal text-destructive">{linkError}</span> : null}
        </label>
        <LeadSelectField label="Assignee" value={ownerId} onChange={setOwnerId} options={ownerOptions} disabled={isSaving} />
        <LeadSelectField label="Reminder" value={reminder} onChange={(next) => setReminder(next || "none")} options={REMINDER_SELECT_OPTIONS} disabled={isSaving} />
      </div>
      <MultiSelect label="Attendees (get an email invite)" value={attendeeIds} onChange={setAttendeeIds} options={memberOptions} placeholder="Pick team members" disabled={isSaving} />
      <div className="flex justify-end">
        <Button type="button" disabled={isSaving || !title.trim() || !slot.from || !slot.to || Boolean(linkError)} onClick={() => void submit()}>
          Schedule meeting
        </Button>
      </div>
    </div>
  );
}
