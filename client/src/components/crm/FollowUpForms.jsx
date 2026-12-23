import { AnimatePresence } from "framer-motion";

import { CloseActivityDialog } from "@/components/leads/CloseActivityDialog";
import { LeadNextStepDialog } from "@/components/leads/LeadNextStepDialog";
import { LogCallSheet } from "@/components/leads/LogCallSheet";
import { rescheduleFollowUp } from "@/services/crm/leadActivitiesService";
import { quickPickValue } from "@/utils/crm/leadFollowUpPickUtils";

// The forms of the to-do list. opened: { form: "log" | "done" | "reschedule", row } or null. leadsById: the full leads
export function FollowUpForms({ opened, leadsById, onClose }) {
  const { form, row } = opened ?? {};
  const isMeeting = row?.kind === "meeting";

  // The follow-up of this row is what gets logged, so the form starts with a new next step
  const lead = row && { id: row.leadId, owner_id: row.ownerId, ...row.lead, ...leadsById.get(row.leadId) };
  const leadToLog = row?.kind === "new" ? lead : { ...lead, next_follow_up_at: null };

  return (
    <>
      <AnimatePresence>
        {form === "log" ? <LogCallSheet key="log" lead={leadToLog} onClose={onClose} /> : null}
        {form === "reschedule" ? (
          <LeadNextStepDialog
            key="reschedule"
            title="Reschedule follow-up"
            initial={{ ...quickPickValue("tomorrow"), note: row.note ?? "" }}
            saveFollowUp={(followUp) => rescheduleFollowUp(row.id, followUp)}
            savedText="Follow-up rescheduled."
            onClose={onClose}
          />
        ) : null}
      </AnimatePresence>
      <CloseActivityDialog
        activity={
          form === "done"
            ? {
                kind: isMeeting ? "meeting" : "follow_up",
                id: row.id,
                label: isMeeting ? "Meeting" : "Follow-up",
                result: row.result,
              }
            : null
        }
        onClose={onClose}
      />
    </>
  );
}
