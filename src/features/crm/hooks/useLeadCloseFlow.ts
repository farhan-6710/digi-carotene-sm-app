import { useCallback, useState } from "react";

import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { LeadCloseStep, LeadCloseTarget, LeadNudgeKind } from "@/features/crm/types/leadFlowTypes";
import type { LeadOutcome } from "@/features/crm/types/leadActionTypes";
import { countConsecutiveNoAnswers } from "@/features/crm/utils/leadOutcomeUtils";
import { isOpenStage } from "@/features/crm/utils/leadStageUtils";
import { fetchLeadCalls } from "@/services/crm/leadCallsService";
import { closeLeadTarget } from "@/services/crm/leadCloseService";
import { fetchLeadFollowUps } from "@/services/crm/leadFollowUpsService";
import { patchLead } from "@/services/crm/leadsService";
import { showToast } from "@/shared/utils/showToast";

/** Close with outcome → "Not interested"/no-answer nudge. Next follow-up is set by hand, never prompted. */
export function useLeadCloseFlow(reload: () => Promise<void>) {
  const { settings } = useCrmConfig();
  const [target, setTarget] = useState<LeadCloseTarget | null>(null);
  const [step, setStep] = useState<LeadCloseStep | null>(null);
  const [nudge, setNudge] = useState<{ kind: LeadNudgeKind; count: number } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const finish = useCallback(() => {
    setStep(null);
    setTarget(null);
    setNudge(null);
    void reload();
  }, [reload]);

  const run = useCallback(async (job: () => Promise<void>) => {
    setIsSaving(true);
    try {
      await job();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsSaving(false);
    }
  }, []);

  const submitOutcome = (outcome: LeadOutcome) =>
    run(async () => {
      if (!target) return;
      await closeLeadTarget(target, outcome);
      showToast("success", `${target.label} closed.`);
      const [followUps, calls] = await Promise.all([fetchLeadFollowUps(target.leadId), fetchLeadCalls(target.leadId)]);
      const noAnswers = countConsecutiveNoAnswers(followUps, calls);
      if (outcome === "not_interested" && isOpenStage(target.leadStage)) {
        setNudge({ kind: "not_interested", count: 0 });
        setStep("nudge");
      } else if (outcome === "no_answer" && noAnswers >= settings.no_answer_nudge_attempts && isOpenStage(target.leadStage)) {
        setNudge({ kind: "no_answer", count: noAnswers });
        setStep("nudge");
      } else {
        finish();
      }
    });

  const moveToNurture = () =>
    run(async () => {
      if (!target) return;
      await patchLead(target.leadId, { stage: "nurture" });
      showToast("success", "Lead moved to Nurture.");
      finish();
    });

  const moveToLost = (lostReason: string | null, lostNote: string | null) =>
    run(async () => {
      if (!target) return;
      await patchLead(target.leadId, { stage: "lost", lost_reason: lostReason, lost_note: lostNote });
      showToast("success", "Lead moved to Lost.");
      finish();
    });

  return {
    target,
    step,
    nudge,
    isSaving,
    startClose: (next: LeadCloseTarget) => {
      setTarget(next);
      setStep("outcome");
    },
    cancel: finish,
    submitOutcome,
    dismissNudge: finish,
    askLost: () => setStep("lost"),
    moveToNurture,
    moveToLost,
  };
}
