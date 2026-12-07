import { LeadNextStepDialog } from "@/features/crm/components/LeadNextStepDialog";
import { LeadNudgeDialog } from "@/features/crm/components/LeadNudgeDialog";
import { LeadOutcomeDialog } from "@/features/crm/components/LeadOutcomeDialog";
import { LeadStageChangeDialog } from "@/features/crm/components/LeadStageChangeDialog";
import type { LeadCloseFlowDialogsProps } from "@/features/crm/types/formComponents";

/** Every dialog the close flow can show, driven by `useLeadCloseFlow`. */
export function LeadCloseFlowDialogs({ flow }: LeadCloseFlowDialogsProps) {
  return (
    <>
      <LeadOutcomeDialog
        open={flow.step === "outcome"}
        title={`Close ${flow.target?.label.toLowerCase() ?? "activity"}`}
        isSaving={flow.isSaving}
        onCancel={flow.cancel}
        onSubmit={flow.submitOutcome}
      />
      <LeadNudgeDialog
        open={flow.step === "nudge"}
        kind={flow.nudge?.kind ?? "no_answer"}
        count={flow.nudge?.count ?? 0}
        isSaving={flow.isSaving}
        onNurture={() => void flow.moveToNurture()}
        onLost={flow.askLost}
        onDismiss={() => void flow.dismissNudge()}
      />
      <LeadStageChangeDialog
        open={flow.step === "lost"}
        stage={flow.step === "lost" ? "lost" : null}
        count={1}
        askLostReason
        askExpectedValue={false}
        isSaving={flow.isSaving}
        onCancel={() => void flow.dismissNudge()}
        onConfirm={(extras) => flow.moveToLost(extras.lostReason, extras.lostNote)}
      />
      <LeadNextStepDialog
        open={flow.step === "next"}
        isSaving={flow.isSaving}
        onSave={flow.saveNextStep}
      />
    </>
  );
}
