import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RotateCcw } from "lucide-react";

import { LeadsBulkDialogs } from "@/components/leads/LeadsBulkDialogs";
import { LeadsBulkMenu } from "@/components/leads/LeadsBulkMenu";
import { Button } from "@/components/ui/button";
import { BULK_ACTION_VERBS } from "@/constants/crm/leadList";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { useExportLeads } from "@/hooks/crm/useExportLeads";
import { usePermissions } from "@/hooks/shared/usePermissions";
import { updateLeadsInBulk } from "@/services/crm/leadsService";
import { countLeads } from "@/utils/crm/leadListFormatUtils";
import { needsExpectedValue, needsLostReason } from "@/utils/crm/leadStageUtils";
import { showToast } from "@/utils/shared/showToast";

// Stands in the place of the search while leads are selected: how many, and what can be done with all of them
export function LeadsBulkBar({ selection, matchingCount, showDeleted }) {
  const queryClient = useQueryClient();
  const { canCrm } = usePermissions();
  const { stages } = useCrmConfig();
  const { ownerOptions } = useCrmMembers();
  const exportMutation = useExportLeads();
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

  const moreOptions = [
    { value: "tag", label: "Add a tag" },
    ...(canCrm("importExportLeads") ? [{ value: "export", label: `Export ${countLeads(count)}` }] : []),
    ...(canCrm("deleteLeads") ? [{ value: "delete", label: `Delete ${countLeads(count)}` }] : []),
  ];

  return (
    // On a phone the number and Clear are one row, the actions two by two below it
    <div className="flex w-screen max-w-full flex-wrap items-center gap-2 sm:contents">
      <span className="font-semibold">{count} selected</span>
      {selection.isPageSelected && matchingCount > count ? (
        <Button size="inline" variant="link" onClick={selection.selectAll}>
          Select all {matchingCount}
        </Button>
      ) : null}
      <div className="order-1 grid w-full grid-cols-2 gap-2 sm:contents [&>:last-child:nth-child(odd)]:col-span-2">
        {showDeleted ? (
          <Button size="sm" disabled={isSaving} onClick={() => changeLeads({ action: "restore" })}>
            <RotateCcw aria-hidden="true" /> Restore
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
            <LeadsBulkMenu
              label="More"
              options={moreOptions}
              disabled={isSaving || exportMutation.isPending}
              onPick={(action) => (action === "export" ? exportMutation.mutate(selectedLeads) : setAsking({ action }))}
            />
          </>
        )}
      </div>
      <Button size="sm" variant="ghost" className="max-sm:ml-auto" disabled={isSaving} onClick={selection.clear}>
        Clear
      </Button>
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
