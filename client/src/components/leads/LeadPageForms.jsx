import { AnimatePresence } from "framer-motion";

import { CloseActivityDialog } from "@/components/leads/CloseActivityDialog";
import { DeleteLeadDialog } from "@/components/leads/DeleteLeadDialog";
import { LeadConvertSheet } from "@/components/leads/LeadConvertSheet";
import { LeadFormSheet } from "@/components/leads/LeadFormSheet";
import { LeadHistorySheet } from "@/components/leads/LeadHistorySheet";
import { LeadMeetingFormSheet } from "@/components/leads/LeadMeetingFormSheet";
import { LeadMergeSheet } from "@/components/leads/LeadMergeSheet";
import { LeadNextStepDialog } from "@/components/leads/LeadNextStepDialog";
import { LeadTaskFormSheet } from "@/components/leads/LeadTaskFormSheet";
import { LogCallSheet } from "@/components/leads/LogCallSheet";
import { updateNextFollowUp } from "@/services/crm/leadActivitiesService";
import { nextFollowUpDraft } from "@/utils/crm/leadFollowUpPickUtils";

// The forms and questions of the lead page. openPart: the name of the one that is open, or null.
// closingItem: the open item that is about to be marked as done, or null
export function LeadPageForms({ data, openPart, onClose, closingItem, onCloseItemEnd }) {
  const { lead } = data;

  return (
    <>
      <AnimatePresence>
        {openPart === "log" ? <LogCallSheet key="log" lead={lead} onClose={onClose} /> : null}
        {openPart === "meeting" ? <LeadMeetingFormSheet key="meeting" lead={lead} onClose={onClose} /> : null}
        {openPart === "task" ? <LeadTaskFormSheet key="task" lead={lead} onClose={onClose} /> : null}
        {openPart === "followUp" ? (
          <LeadNextStepDialog
            key="followUp"
            title="Next follow-up"
            initial={nextFollowUpDraft(data.follow_ups)}
            saveFollowUp={(followUp) => updateNextFollowUp(lead.id, followUp)}
            savedText="Follow-up saved."
            onClose={onClose}
          />
        ) : null}
        {openPart === "edit" ? <LeadFormSheet key="edit" lead={lead} onClose={onClose} /> : null}
        {openPart === "merge" ? <LeadMergeSheet key="merge" lead={lead} onClose={onClose} /> : null}
        {openPart === "convert" ? <LeadConvertSheet key="convert" lead={lead} onClose={onClose} /> : null}
        {openPart === "history" ? <LeadHistorySheet key="history" entries={data.audit} onClose={onClose} /> : null}
      </AnimatePresence>
      <DeleteLeadDialog lead={lead} open={openPart === "delete"} onClose={onClose} />
      <CloseActivityDialog activity={closingItem} onClose={onCloseItemEnd} />
    </>
  );
}
