import { LeadCloseFlowDialogs } from "@/features/crm/components/LeadCloseFlowDialogs";
import { LeadConvertDialog } from "@/features/crm/components/LeadConvertDialog";
import { LeadDialog } from "@/features/crm/components/LeadDialog";
import { LeadHistorySheet } from "@/features/crm/components/LeadHistorySheet";
import { LeadMergeDialog } from "@/features/crm/components/LeadMergeDialog";
import { LeadNextStepDialog } from "@/features/crm/components/LeadNextStepDialog";
import { LeadStageChangeDialog } from "@/features/crm/components/LeadStageChangeDialog";
import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadDetailDialogsProps } from "@/features/crm/types/leadsPageComponents";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";

/** Every dialog and sheet opened from the lead detail page. */
export function LeadDetailDialogs({ page, lead }: LeadDetailDialogsProps) {
  const { open, setDialog, stage, detail } = page;
  const { stageLabel } = useCrmConfig();

  return (
    <>
      <LeadDialog {...page.form.dialog} />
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
