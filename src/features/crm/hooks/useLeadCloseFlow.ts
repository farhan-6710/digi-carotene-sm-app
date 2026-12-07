import { useCallback, useState } from "react";

import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type {
  IstDateTime,
  LeadCloseStep,
  LeadCloseTarget,
  LeadNudgeKind,
  LeadOutcome,
  LeadStage,
} from "@/features/crm/types/types";
import { countConsecutiveNoAnswers, followUpStatusForOutcome } from "@/features/crm/utils/leadOutcomeUtils";
import { isOpenStage } from "@/features/crm/utils/leadStageUtils";
import { fetchLeadCalls, updateLeadCall, updateLeadMeeting, updateLeadTask } from "@/services/crm/leadActivitiesService";
import { fetchLeadFollowUps, setNextFollowUp, updateLeadFollowUp } from "@/services/crm/leadFollowUpsService";
import { patchLead } from "@/services/crm/leadsService";
import { showToast } from "@/shared/utils/showToast";

function closeTarget(target: LeadCloseTarget, outcome: LeadOutcome) {
  const done = { status: "completed" as const, outcome };
  if (target.kind === "call") return updateLeadCall(target.id, done);
  if (target.kind === "meeting") return updateLeadMeeting(target.id, done);
  if (target.kind === "task") return updateLeadTask(target.id, done);
  return updateLeadFollowUp(target.id, { status: followUpStatusForOutcome(outcome), outcome });
}

/** Close with outcome → "Not interested"/no-answer nudge → require a next step for open leads. */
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

  /** Ask for a new follow-up when an open lead has none left. */
  const checkNextStep = useCallback(
    async (leadId: string, stage: LeadStage) => {
      if (!isOpenStage(stage)) return finish();
      const followUps = await fetchLeadFollowUps(leadId);
      if (followUps.some((row) => row.status === "pending")) return finish();
      setStep("next");
    },
    [finish],
  );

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
      await closeTarget(target, outcome);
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
        await checkNextStep(target.leadId, target.leadStage);
      }
    });

  const moveToNurture = () =>
    run(async () => {
      if (!target) return;
      await patchLead(target.leadId, { stage: "nurture" });
      showToast("success", "Lead moved to Nurture.");
      await checkNextStep(target.leadId, "nurture");
    });

  const moveToLost = (lostReason: string | null, lostNote: string | null) =>
    run(async () => {
      if (!target) return;
      await patchLead(target.leadId, { stage: "lost", lost_reason: lostReason, lost_note: lostNote });
      showToast("success", "Lead moved to Lost.");
      finish();
    });

  const saveNextStep = (value: IstDateTime) =>
    run(async () => {
      if (!target) return;
      await setNextFollowUp(target.leadId, value.date, value.time);
      showToast("success", "Next follow-up scheduled.");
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
    dismissNudge: () => target && run(() => checkNextStep(target.leadId, target.leadStage)),
    askLost: () => setStep("lost"),
    moveToNurture,
    moveToLost,
    saveNextStep,
  };
}
