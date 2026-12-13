import { useCallback, useState } from "react";

import type { LeadCloseStep, LeadCloseTarget } from "@/features/crm/types/leadFlowTypes";
import { closeLeadTarget } from "@/services/crm/leadCloseService";
import { showToast } from "@/shared/utils/showToast";

/** Confirm close → mark done. No outcome picker; next follow-up is set by hand. */
export function useLeadCloseFlow(reload: () => Promise<void>) {
  const [target, setTarget] = useState<LeadCloseTarget | null>(null);
  const [step, setStep] = useState<LeadCloseStep | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const finish = useCallback(() => {
    setStep(null);
    setTarget(null);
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

  const confirmClose = () =>
    run(async () => {
      if (!target) return;
      await closeLeadTarget(target);
      showToast("success", `${target.label} closed.`);
      finish();
    });

  return {
    target,
    step,
    isSaving,
    startClose: (next: LeadCloseTarget) => {
      setTarget(next);
      setStep("confirm");
    },
    cancel: finish,
    confirmClose,
  };
}
