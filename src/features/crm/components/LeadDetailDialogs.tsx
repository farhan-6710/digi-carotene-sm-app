import { LeadCloseFlowDialogs } from "@/features/crm/components/LeadCloseFlowDialogs";
import { LeadConvertDialog } from "@/features/crm/components/LeadConvertDialog";
import { LeadDialog } from "@/features/crm/components/LeadDialog";
import { LeadHistorySheet } from "@/features/crm/components/LeadHistorySheet";
import { LeadLogCallDialog } from "@/features/crm/components/LeadLogCallDialog";
import { LeadMergeDialog } from "@/features/crm/components/LeadMergeDialog";
import { LeadNextStepDialog } from "@/features/crm/components/LeadNextStepDialog";
import { LeadStageChangeDialog } from "@/features/crm/components/LeadStageChangeDialog";
import type { LeadDetailDialogsProps } from "@/features/crm/types/leadsPageComponents";
import { ConfirmationModal } from "@/shared/components/ConfirmationModal";

/** Every dialog and sheet opened from the lead detail page. */
export function LeadDetailDialogs({ page, lead }: LeadDetailDialogsProps) {
  const { open, setDialog, stage, prompt, detail } = page;

  return (
    <>
      <LeadDialog {...page.form.dialog} />
      <LeadStageChangeDialog {...stage.dialog} />
      <LeadNextStepDialog open={stage.needsNextStep} isSaving={stage.isSaving} onSave={stage.saveNextStep} />
      <LeadNextStepDialog
        open={open.followUp}
        title="Set next follow-up"
        onCancel={() => setDialog("followUp", false)}
        onSave={page.saveFollowUp}
      />
      <LeadLogCallDialog prompt={prompt.prompt} onSkip={prompt.skip} onLog={prompt.log} />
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
        description="It moves to Deleted and can be restored for 30 days."
        confirmLabel="Remove"
        confirmVariant="destructive"
        onConfirm={page.deleteLead}
      />
    </>
  );
}
