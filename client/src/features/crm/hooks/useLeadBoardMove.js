import { useState } from "react";
import { useNavigate } from "react-router";

import { buildLeadDetailPath } from "@/features/crm/constants/routes";
import { canLeaveStage, missingStageFields } from "@/features/crm/utils/leadStageUtils";
import { patchLead } from "@/services/crm/leadsService";
import { showToast } from "@/shared/utils/showToast";

/** Optimistic board drag: move the card, ask for missing fields, save, revert on cancel/error. */
export function useLeadBoardMove({ leads, setLeads }) {
  const navigate = useNavigate();
  const [pending, setPending] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const replace = (row) =>
    setLeads((current) => current.map((lead) => (lead.id === row.id ? row : lead)));

  const save = async (original, stage, extras) => {
    const patch = { stage };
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

  const onMove = (leadId, stage) => {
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
      onConfirm: (extras) => {
        if (pending) return save(pending.original, pending.stage, extras);
      },
    },
  };
}
