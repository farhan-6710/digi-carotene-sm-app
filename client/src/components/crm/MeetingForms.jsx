import { AnimatePresence } from "framer-motion";

import { CloseActivityDialog } from "@/components/leads/CloseActivityDialog";
import { DeleteTimelineEntryDialog } from "@/components/leads/DeleteTimelineEntryDialog";
import { LeadMeetingFormSheet } from "@/components/leads/LeadMeetingFormSheet";

// The forms of the Meetings page. opened: { form: "add" | "edit" | "done" | "delete", meeting } or null
export function MeetingForms({ opened, onClose }) {
  const { form, meeting } = opened ?? {};

  return (
    <>
      <AnimatePresence>
        {form === "add" ? <LeadMeetingFormSheet key="add" onClose={onClose} /> : null}
        {form === "edit" ? <LeadMeetingFormSheet key="edit" lead={meeting.lead} meeting={meeting} onClose={onClose} /> : null}
      </AnimatePresence>
      <CloseActivityDialog
        activity={form === "done" ? { kind: "meeting", id: meeting.id, label: "Meeting", result: meeting.description } : null}
        onClose={onClose}
      />
      <DeleteTimelineEntryDialog
        entry={form === "delete" ? { kind: "meeting", refId: meeting.id, title: "Meeting" } : null}
        onClose={onClose}
      />
    </>
  );
}
