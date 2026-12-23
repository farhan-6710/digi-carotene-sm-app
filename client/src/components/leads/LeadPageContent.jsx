import { useState } from "react";

import { CloseActivityDialog } from "@/components/leads/CloseActivityDialog";
import { DeleteLeadDialog } from "@/components/leads/DeleteLeadDialog";
import { LeadComposer } from "@/components/leads/LeadComposer";
import { LeadConvertDialog } from "@/components/leads/LeadConvertDialog";
import { LeadDetailHeader } from "@/components/leads/LeadDetailHeader";
import { LeadDetailSidebar } from "@/components/leads/LeadDetailSidebar";
import { LeadFormDialog } from "@/components/leads/LeadFormDialog";
import { LeadHistorySheet } from "@/components/leads/LeadHistorySheet";
import { LeadMergeDialog } from "@/components/leads/LeadMergeDialog";
import { LeadNextStepDialog } from "@/components/leads/LeadNextStepDialog";
import { LeadTimeline } from "@/components/leads/LeadTimeline";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { updateNextFollowUp } from "@/services/crm/leadActivitiesService";
import { nextFollowUpDraft } from "@/utils/crm/leadFollowUpPickUtils";
import { buildLeadTimeline } from "@/utils/crm/leadTimelineUtils";

// The lead page once the lead has loaded. data is the lead with everything on its timeline
export function LeadPageContent({ data }) {
  const { lead } = data;
  const { stageLabel } = useCrmConfig();
  const { memberName } = useCrmMembers();
  const [openDialog, setOpenDialog] = useState(null); // edit, merge, convert, followUp, history or delete
  const [closingEntry, setClosingEntry] = useState(null);

  const isConverted = Boolean(lead.converted_client_id);
  const entries = buildLeadTimeline(data, { stageLabel, memberName });

  const closeDialog = () => setOpenDialog(null);
  const openActivityClose = (entry) => setClosingEntry({ kind: entry.kind, id: entry.refId, label: entry.title });

  return (
    <>
      <LeadDetailHeader lead={lead} onOpenDialog={setOpenDialog} />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 lg:order-last">
          <LeadDetailSidebar
            lead={lead}
            entries={entries}
            canClose={!isConverted}
            onCloseEntry={openActivityClose}
            onEdit={isConverted ? undefined : () => setOpenDialog("edit")}
          />
        </div>
        <div className="min-w-0 space-y-4">
          <LeadComposer lead={lead} />
          <LeadTimeline entries={entries} canEdit={!isConverted} onCloseEntry={openActivityClose} />
        </div>
      </div>

      <LeadFormDialog lead={lead} open={openDialog === "edit"} onOpenChange={closeDialog} />
      <LeadMergeDialog lead={lead} open={openDialog === "merge"} onOpenChange={closeDialog} />
      <LeadConvertDialog lead={lead} open={openDialog === "convert"} onClose={closeDialog} />
      <LeadHistorySheet open={openDialog === "history"} onOpenChange={closeDialog} entries={data.audit} />
      <DeleteLeadDialog lead={lead} open={openDialog === "delete"} onClose={closeDialog} />
      <CloseActivityDialog activity={closingEntry} onClose={() => setClosingEntry(null)} />
      {openDialog === "followUp" ? (
        <LeadNextStepDialog
          title="Set next follow-up"
          initial={nextFollowUpDraft(data.follow_ups)}
          saveFollowUp={(followUp) => updateNextFollowUp(lead.id, followUp)}
          savedText="Follow-up updated."
          onClose={closeDialog}
        />
      ) : null}
    </>
  );
}
