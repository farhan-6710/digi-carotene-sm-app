import { useState } from "react";

import type { LeadStageChangeExtras } from "@/features/crm/types/components";
import type { Lead, LeadStage } from "@/features/crm/types/types";
import { canLeaveStage, missingStageFields } from "@/features/crm/utils/leadStageUtils";
import { patchLead } from "@/services/crm/leadsService";
import type { LeadPatch } from "@/features/crm/types/leadActionTypes";
import { showToast } from "@/shared/utils/showToast";

type Options = {
  lead: Lead | null;
  reload: () => Promise<void>;
};

/** Inline stage dropdown: confirm (asking for missing fields when needed), then save. No follow-up prompts. */
export function useLeadStageChange({ lead, reload }: Options) {
  const [pendingStage, setPendingStage] = useState<LeadStage | null>(null);
  const [confirmStage, setConfirmStage] = useState<LeadStage | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const save = async (stage: LeadStage, extras?: LeadStageChangeExtras) => {
    if (!lead) return;
    const patch: LeadPatch = { stage };
    if (extras?.lostReason) {
      patch.lost_reason = extras.lostReason;
      patch.lost_note = extras.lostNote;
    }
    if (extras?.expectedValueMonthly !== null && extras?.expectedValueMonthly !== undefined) {
      patch.expected_value_monthly = extras.expectedValueMonthly;
      patch.deal_type = extras.dealType;
    }
    setIsSaving(true);
    try {
      await patchLead(lead.id, patch);
      showToast("success", "Stage updated.");
      setPendingStage(null);
      setConfirmStage(null);
      await reload();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to change stage.");
    } finally {
      setIsSaving(false);
    }
  };

  const requestStage = (stage: LeadStage) => {
    if (!lead || stage === lead.stage) return;
    if (!canLeaveStage(lead)) {
      showToast("error", "A converted lead stays Won.");
      return;
    }
    const missing = missingStageFields(lead, stage);
    if (missing.lostReason || missing.expectedValue) setPendingStage(stage);
    else setConfirmStage(stage);
  };

  const missing = pendingStage && lead ? missingStageFields(lead, pendingStage) : null;

  return {
    requestStage,
    isSaving,
    confirm: {
      stage: confirmStage,
      onCancel: () => setConfirmStage(null),
      onConfirm: () => (confirmStage ? save(confirmStage) : undefined),
    },
    dialog: {
      open: pendingStage !== null,
      stage: pendingStage,
      count: 1,
      askLostReason: missing?.lostReason ?? false,
      askExpectedValue: missing?.expectedValue ?? false,
      isSaving,
      onCancel: () => setPendingStage(null),
      onConfirm: (extras: LeadStageChangeExtras) => {
        if (pendingStage) return save(pendingStage, extras);
      },
    },
  };
}
