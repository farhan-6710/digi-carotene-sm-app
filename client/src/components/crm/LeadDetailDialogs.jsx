import { LeadCloseFlowDialogs } from "@/components/crm/LeadCloseFlowDialogs";
import { LeadConvertDialog } from "@/components/crm/LeadConvertDialog";
import { LeadDialog } from "@/components/crm/LeadDialog";
import { LeadHistorySheet } from "@/components/crm/LeadHistorySheet";
import { LeadMergeDialog } from "@/components/crm/LeadMergeDialog";
import { LeadNextStepDialog } from "@/components/crm/LeadNextStepDialog";
import { LeadStageChangeDialog } from "@/components/crm/LeadStageChangeDialog";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { ConfirmationModal } from "@/components/shared/ConfirmationModal";

/** Every dialog and sheet opened from the lead detail page. */
export function LeadDetailDialogs({ page, lead }) {
  const { open, setDialog, stage, detail } = page;
  const { stageLabel } = useCrmConfig();

  return (
    <>
      <LeadDialog
        lead={lead}
        open={open.edit}
        onOpenChange={(value) => setDialog("edit", value)}
        onSaved={detail.reload}
      />
      <LeadStageChangeDialog {...stage.dialog} />
      <ConfirmationModal
        open={stage.confirm.stage !== null}
        onOpenChange={(value) => !value && stage.confirm.onCancel()}
        title={`Move to ${stage.confirm.stage ? stageLabel(stage.confirm.stage) : ""}?`}
        description={`${lead.name} will move from ${stageLabel(lead.stage)} to ${stage.confirm.stage ? stageLabel(stage.confirm.stage) : ""}.`}
        confirmLabel="Yes, update stage"
        loading={stage.isSaving}
        onConfirm={stage.confirm.onConfirm}
      />
      {open.followUp ? (
        <LeadNextStepDialog
          open
          title="Set next follow-up"
          initial={page.followUpDraft}
          onCancel={() => setDialog("followUp", false)}
          onSave={page.saveFollowUp}
        />
      ) : null}
      <LeadCloseFlowDialogs flow={page.closeFlow} />
      <LeadHistorySheet open={open.history} onOpenChange={(value) => setDialog("history", value)} entries={detail.audit} />
      <LeadMergeDialog
        lead={lead}
        open={open.merge}
        onOpenChange={(value) => setDialog("merge", value)}
        onMerged={detail.reload}
      />
      <LeadConvertDialog
        lead={lead}
        open={open.convert}
        onOpenChange={(value) => setDialog("convert", value)}
        onConverted={detail.reload}
      />
      <ConfirmationModal
        open={open.delete}
        onOpenChange={(value) => setDialog("delete", value)}
        title="Remove this lead?"
        description="It moves to Deleted, where an admin can restore it."
        confirmLabel="Remove"
        confirmVariant="destructive"
        onConfirm={page.deleteLead}
      />
    </>
  );
}
