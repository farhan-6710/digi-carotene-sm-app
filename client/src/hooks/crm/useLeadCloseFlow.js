import { useCallback, useState } from "react";

import { closeLeadTarget } from "@/services/crm/leadCloseService";
import { showToast } from "@/utils/shared/showToast";

/** Confirm close → mark done. No outcome picker; next follow-up is set by hand. */
export function useLeadCloseFlow(reload) {
  const [target, setTarget] = useState(null);
  const [step, setStep] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const finish = useCallback(() => {
    setStep(null);
    setTarget(null);
    void reload();
  }, [reload]);

  const run = useCallback(async (job) => {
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
    startClose: (next) => {
      setTarget(next);
      setStep("confirm");
    },
    cancel: finish,
    confirmClose,
  };
}
