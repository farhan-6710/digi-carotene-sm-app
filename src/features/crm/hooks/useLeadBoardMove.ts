import { useState, type Dispatch, type SetStateAction } from "react";
import { useNavigate } from "react-router";

import { buildLeadDetailPath } from "@/features/crm/constants/routes";
import type { LeadStageChangeExtras } from "@/features/crm/types/components";
import type { Lead, LeadStage } from "@/features/crm/types/types";
import { canLeaveStage, missingStageFields } from "@/features/crm/utils/leadStageUtils";
import { patchLead } from "@/services/crm/leadsService";
import type { LeadPatch } from "@/features/crm/types/leadActionTypes";
import { showToast } from "@/shared/utils/showToast";

type Options = {
  leads: Lead[];
  setLeads: Dispatch<SetStateAction<Lead[]>>;
};

type PendingMove = { original: Lead; stage: LeadStage; askLostReason: boolean; askExpectedValue: boolean };

/** Optimistic board drag: move the card, ask for missing fields, save, revert on cancel/error. */
export function useLeadBoardMove({ leads, setLeads }: Options) {
  const navigate = useNavigate();
  const [pending, setPending] = useState<PendingMove | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const replace = (row: Lead) =>
    setLeads((current) => current.map((lead) => (lead.id === row.id ? row : lead)));

  const save = async (original: Lead, stage: LeadStage, extras: LeadStageChangeExtras | null) => {
    const patch: LeadPatch = { stage };
    if (extras?.lostReason) {
      patch.lost_reason = extras.lostReason;
      patch.lost_note = extras.lostNote;
    }
    if (extras?.expectedValueMonthly != null) {
      patch.expected_value_monthly = extras.expectedValueMonthly;
      patch.deal_type = extras.dealType;
    }
    setIsSaving(true);
    try {
      replace(await patchLead(original.id, patch));
      if (stage === "won") {
        showToast("success", `${original.name} moved to Won.`, {
          action: { label: "Convert to client", onClick: () => navigate(buildLeadDetailPath(original.id)) },
        });
      } else {
        showToast("success", `${original.name} moved.`);
      }
    } catch (err) {
      replace(original);
      showToast("error", err instanceof Error ? err.message : "Failed to move lead.");
    } finally {
      setIsSaving(false);
      setPending(null);
    }
  };

  const onMove = (leadId: string, stage: LeadStage) => {
    const original = leads.find((lead) => lead.id === leadId);
    if (!original || original.stage === stage) return;
    if (!canLeaveStage(original)) {
      showToast("info", "A converted lead stays Won.");
      return;
    }
    replace({ ...original, stage, stage_changed_at: new Date().toISOString() });
    const missing = missingStageFields(original, stage);
    if (missing.lostReason || missing.expectedValue) {
      setPending({ original, stage, askLostReason: missing.lostReason, askExpectedValue: missing.expectedValue });
    } else {
      void save(original, stage, null);
    }
  };

  return {
    onMove,
    stageDialog: {
      open: pending !== null,
      stage: pending?.stage ?? null,
      count: 1,
      askLostReason: pending?.askLostReason ?? false,
      askExpectedValue: pending?.askExpectedValue ?? false,
      isSaving,
      onCancel: () => {
        if (pending) replace(pending.original);
        setPending(null);
      },
      onConfirm: (extras: LeadStageChangeExtras) => {
        if (pending) return save(pending.original, pending.stage, extras);
      },
    },
  };
}
