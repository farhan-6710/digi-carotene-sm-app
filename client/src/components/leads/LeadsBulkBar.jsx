import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RotateCcw, Tag, Trash2 } from "lucide-react";

import { ExportLeadsButton } from "@/components/leads/ExportLeadsButton";
import { LeadsBulkDialogs } from "@/components/leads/LeadsBulkDialogs";
import { LeadsBulkMenu } from "@/components/leads/LeadsBulkMenu";
import { Button } from "@/components/ui/button";
import { BULK_ACTION_VERBS } from "@/constants/crm/leadList";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { updateLeadsInBulk } from "@/services/crm/leadsService";
import { countLeads } from "@/utils/crm/leadListFormatUtils";
import { needsExpectedValue, needsLostReason } from "@/utils/crm/leadStageUtils";
import { showToast } from "@/utils/shared/showToast";

// How many leads are selected, with everything that can be done with all of them.
export function LeadsBulkBar({ selection, matchingCount, showDeleted }) {
  const queryClient = useQueryClient();
  const { canCrm } = usePermissions();
  const { stages } = useCrmConfig();
  const { ownerOptions } = useCrmMembers();
  // The action that asks something first: { action, value }
  const [asking, setAsking] = useState(null);

  const { selectedLeads } = selection;
  const count = selectedLeads.length;
  const lacksValue = selectedLeads.some((lead) => lead.expected_value_monthly === null);

  // Change all selected leads using the leads API. Leads that can't be changed are skipped
  const bulkMutation = useMutation({
    mutationFn: updateLeadsInBulk,
    onSuccess: ({ changed }, { ids, action }) => {
      const skipped = ids.length - changed;
      const skippedText = skipped > 0 ? ` ${skipped} skipped (already set, converted or not allowed).` : "";
      showToast(changed > 0 ? "success" : "info", `${BULK_ACTION_VERBS[action]} ${countLeads(changed)}.${skippedText}`);
      setAsking(null);
      selection.clear();
    },
    onError: (error, { action }) => {
      showToast("error", error.message);
      // A question with fields stays open, so nothing has to be typed again
      if (action === "owner" || action === "delete") setAsking(null);
    },
    // Always refresh: the server may have changed some leads before it failed
    onSettled: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS }),
  });
  const isSaving = bulkMutation.isPending;
  const changeLeads = (change) => bulkMutation.mutate({ ids: selectedLeads.map((lead) => lead.id), ...change });

  // Some stages need a reason or a value first
  function changeStage(stage) {
    const mustAsk = needsLostReason(stage) || (needsExpectedValue(stage) && lacksValue);
    if (mustAsk) setAsking({ action: "stage", value: stage });
    else changeLeads({ action: "stage", value: stage });
  }

  return (
    <div className="space-y-2 rounded-2xl border border-primary/30 bg-primary/5 px-4 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-2 text-sm font-semibold text-foreground">{count} selected</span>
        {showDeleted ? (
          <Button size="sm" disabled={isSaving} onClick={() => changeLeads({ action: "restore" })}>
            <RotateCcw className="size-4" /> Restore
          </Button>
        ) : (
          <>
            <LeadsBulkMenu
              label="Change stage"
              options={stages.map((stage) => ({ value: stage.key, label: stage.label }))}
              disabled={isSaving}
              onPick={changeStage}
            />
            {canCrm("reassignLeads") ? (
              <LeadsBulkMenu
                label="Assign owner"
                options={ownerOptions}
                disabled={isSaving}
                onPick={(ownerId) => setAsking({ action: "owner", value: ownerId })}
              />
            ) : null}
            <Button size="sm" variant="outline" disabled={isSaving} onClick={() => setAsking({ action: "tag" })}>
              <Tag className="size-4" /> Add tag
            </Button>
            <ExportLeadsButton leads={selectedLeads} size="sm">Export CSV</ExportLeadsButton>
            {canCrm("deleteLeads") ? (
              <Button size="sm" variant="destructive" disabled={isSaving} onClick={() => setAsking({ action: "delete" })}>
                <Trash2 className="size-4" /> Delete
              </Button>
            ) : null}
          </>
        )}
        <Button size="sm" variant="ghost" className="ml-auto" disabled={isSaving} onClick={selection.clear}>
          Clear
        </Button>
      </div>
      {selection.isPageSelected && matchingCount > count ? (
        <p className="text-xs text-muted-foreground">
          All {count} leads on this page are selected.{" "}
          <button type="button" className="font-semibold text-primary underline-offset-2 hover:underline" onClick={selection.selectAll}>
            Select all {matchingCount} matching
          </button>
        </p>
      ) : null}
      <LeadsBulkDialogs
        asking={asking}
        count={count}
        lacksValue={lacksValue}
        isSaving={isSaving}
        onClose={() => setAsking(null)}
        onConfirm={(extras) => changeLeads({ ...asking, ...extras })}
      />
    </div>
  );
}
