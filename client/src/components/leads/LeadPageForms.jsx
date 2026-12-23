import { CloseActivityDialog } from "@/components/leads/CloseActivityDialog";
import { DeleteLeadDialog } from "@/components/leads/DeleteLeadDialog";
import { LeadConvertDialog } from "@/components/leads/LeadConvertDialog";
import { LeadFormDialog } from "@/components/leads/LeadFormDialog";
import { LeadHistorySheet } from "@/components/leads/LeadHistorySheet";
import { LeadMeetingFormSheet } from "@/components/leads/LeadMeetingFormSheet";
import { LeadMergeDialog } from "@/components/leads/LeadMergeDialog";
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
      {openPart === "log" ? <LogCallSheet lead={lead} onClose={onClose} /> : null}
      {openPart === "meeting" ? <LeadMeetingFormSheet lead={lead} onClose={onClose} /> : null}
      {openPart === "task" ? <LeadTaskFormSheet lead={lead} onClose={onClose} /> : null}
      {openPart === "followUp" ? (
        <LeadNextStepDialog
          title="Next follow-up"
          initial={nextFollowUpDraft(data.follow_ups)}
          saveFollowUp={(followUp) => updateNextFollowUp(lead.id, followUp)}
          savedText="Follow-up saved."
          onClose={onClose}
        />
      ) : null}
      <LeadFormDialog lead={lead} open={openPart === "edit"} onOpenChange={onClose} />
      <LeadMergeDialog lead={lead} open={openPart === "merge"} onOpenChange={onClose} />
      <LeadConvertDialog lead={lead} open={openPart === "convert"} onClose={onClose} />
      <LeadHistorySheet open={openPart === "history"} onOpenChange={onClose} entries={data.audit} />
      <DeleteLeadDialog lead={lead} open={openPart === "delete"} onClose={onClose} />
      <CloseActivityDialog activity={closingItem} onClose={onCloseItemEnd} />
    </>
  );
}
