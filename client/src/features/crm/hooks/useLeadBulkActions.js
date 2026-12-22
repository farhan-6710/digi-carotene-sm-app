import { useState } from "react";

import { needsExpectedValue, needsLostReason } from "@/features/crm/utils/leadStageUtils";
import { bulkUpdateLeads } from "@/services/crm/leadActionsService";
import { setMissingExpectedValue } from "@/services/crm/leadListService";
import { showToast } from "@/shared/utils/showToast";

const plural = (n) => `${n} lead${n === 1 ? "" : "s"}`;

/** Bulk stage / owner / tag / delete / restore through `crm_bulk_update_leads` (one transaction each). */
export function useLeadBulkActions({ selectedLeads, ownerName, reload, clear }) {
  const [isWorking, setIsWorking] = useState(false);
  const [stageTarget, setStageTarget] = useState(null);
  const [ownerTarget, setOwnerTarget] = useState(null);
  const [tagOpen, setTagOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const ids = selectedLeads.map((lead) => lead.id);
  const missingValueIds = selectedLeads
    .filter((lead) => lead.expected_value_monthly === null)
    .map((lead) => lead.id);

  const run = async (action, value, verb, lostReason = null) => {
    setIsWorking(true);
    try {
      const changed = await bulkUpdateLeads(ids, action, value, lostReason);
      const skipped = ids.length - changed;
      showToast(
        changed > 0 ? "success" : "info",
        `${verb} ${plural(changed)}.${skipped > 0 ? ` ${skipped} skipped (already set, converted or not allowed).` : ""}`,
      );
      clear();
      await reload();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Bulk update failed.");
    } finally {
      setIsWorking(false);
      setStageTarget(null);
      setOwnerTarget(null);
      setTagOpen(false);
      setDeleteOpen(false);
    }
  };

  const applyStage = async (stage, extras) => {
    if (extras?.expectedValueMonthly != null && missingValueIds.length > 0) {
      try {
        await setMissingExpectedValue(missingValueIds, extras.expectedValueMonthly, extras.dealType);
      } catch (err) {
        showToast("error", err instanceof Error ? err.message : "Failed to set expected value.");
        return;
      }
    }
    await run("stage", stage, "Moved", extras?.lostReason ?? null);
  };

  const askValue = stageTarget !== null && needsExpectedValue(stageTarget) && missingValueIds.length > 0;

  return {
    isWorking,
    requestStage: (stage) => {
      if (needsLostReason(stage) || (needsExpectedValue(stage) && missingValueIds.length > 0)) {
        setStageTarget(stage);
      } else {
        void applyStage(stage, null);
      }
    },
    stageDialog: {
      open: stageTarget !== null,
      stage: stageTarget,
      count: ids.length,
      askLostReason: stageTarget !== null && needsLostReason(stageTarget),
      askExpectedValue: askValue,
      isSaving: isWorking,
      onCancel: () => setStageTarget(null),
      onConfirm: (extras) => {
        if (stageTarget) return applyStage(stageTarget, extras);
      },
    },
    requestAssign: setOwnerTarget,
    assignConfirm: {
      open: ownerTarget !== null,
      title: `Reassign ${plural(ids.length)} to ${ownerName(ownerTarget)}?`,
      onOpenChange: (open) => !open && setOwnerTarget(null),
      onConfirm: () => run("owner", ownerTarget, "Reassigned"),
    },
    openTag: () => setTagOpen(true),
    tagDialog: {
      open: tagOpen,
      count: ids.length,
      isSaving: isWorking,
      onCancel: () => setTagOpen(false),
      onConfirm: (tag) => void run("tag", tag, "Tagged"),
    },
    requestDelete: () => setDeleteOpen(true),
    deleteConfirm: {
      open: deleteOpen,
      title: `Delete ${plural(ids.length)}?`,
      onOpenChange: (open) => !open && setDeleteOpen(false),
      onConfirm: () => run("delete", null, "Deleted"),
    },
    restore: () => void run("restore", null, "Restored"),
  };
}
