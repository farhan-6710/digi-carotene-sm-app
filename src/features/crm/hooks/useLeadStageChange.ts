import { useState } from "react";

import type { LeadStageChangeExtras } from "@/features/crm/types/components";
import { CONTACT_IMPLIED_STAGES } from "@/features/crm/constants/leadStages";
import type { IstDateTime } from "@/features/crm/types/timelineTypes";
import type { Lead, LeadStage } from "@/features/crm/types/types";
import { canLeaveStage, isOpenStage, missingStageFields } from "@/features/crm/utils/leadStageUtils";
import { setNextFollowUp } from "@/services/crm/leadFollowUpsService";
import { patchLead } from "@/services/crm/leadsService";
import type { LeadPatch } from "@/features/crm/types/leadActionTypes";
import { showToast } from "@/shared/utils/showToast";

type Options = {
  lead: Lead | null;
  hasContactActivity: boolean;
  reload: () => Promise<void>;
  /** E6-S4: moved to Contacted or later without any logged call/meeting. */
  onNeedsCallLog: () => void;
};

/** Inline stage dropdown: asks for missing fields, then a next step if the lead is open. */
export function useLeadStageChange({ lead, hasContactActivity, reload, onNeedsCallLog }: Options) {
  const [pendingStage, setPendingStage] = useState<LeadStage | null>(null);
  const [needsNextStep, setNeedsNextStep] = useState(false);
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
    }
    setIsSaving(true);
    try {
      await patchLead(lead.id, patch);
      showToast("success", "Stage updated.");
      setPendingStage(null);
      if (CONTACT_IMPLIED_STAGES.includes(stage) && !hasContactActivity) onNeedsCallLog();
      if (isOpenStage(stage) && !lead.next_follow_up_at) setNeedsNextStep(true);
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
    else void save(stage);
  };

  const saveNextStep = async (value: IstDateTime) => {
    if (!lead) return;
    setIsSaving(true);
    try {
      await setNextFollowUp(lead.id, value.date, value.time);
      showToast("success", "Next follow-up scheduled.");
      setNeedsNextStep(false);
      await reload();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to schedule follow-up.");
    } finally {
      setIsSaving(false);
    }
  };

  const missing = pendingStage && lead ? missingStageFields(lead, pendingStage) : null;

  return {
    requestStage,
    isSaving,
    needsNextStep,
    saveNextStep,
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
