import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RotateCcw } from "lucide-react";

import { LeadsBulkDialogs } from "@/components/leads/LeadsBulkDialogs";
import { LeadsBulkMenu } from "@/components/leads/LeadsBulkMenu";
import { LeadsSelectedCount } from "@/components/leads/LeadsSelectedCount";
import { Button } from "@/components/ui/button";
import { BULK_ACTION_VERBS } from "@/constants/crm/leadList";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { useCrmMembers } from "@/hooks/crm/useCrmMembers";
import { useExportLeads } from "@/hooks/crm/useExportLeads";
import { usePermission } from "@/hooks/shared/usePermission";
import { updateLeadsInBulk } from "@/services/crm/leadsService";
import { countLeads } from "@/utils/crm/leadListFormatUtils";
import { needsExpectedValue, needsLostReason } from "@/utils/crm/leadStageUtils";
import { showToast } from "@/utils/shared/showToast";

// Stands in the place of the search while leads are selected: how many, and what can be done with all of them
export function LeadsBulkBar({ selection, matchingCount, showDeleted }) {
  const queryClient = useQueryClient();
  const { can } = usePermission();
  const { stages } = useCrmConfig();
  const { ownerOptions } = useCrmMembers();
  const exportMutation = useExportLeads();
  // The action that asks something first: { action, value }
  const [asking, setAsking] = useState(null);

  // Each action takes only the leads that this person may change that way
  const { selectedLeads } = selection;
  const count = selectedLeads.length;
  const updatable = selectedLeads.filter((lead) => can("leads.update", lead));
  const deletable = selectedLeads.filter((lead) => can("leads.delete", lead));
  const changeable = showDeleted ? deletable : updatable;
  const leadsFor = { stage: updatable, tag: updatable, owner: selectedLeads, delete: deletable, restore: deletable };
  const lacksValue = updatable.some((lead) => lead.expected_value_monthly === null);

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
  const changeLeads = (change) => bulkMutation.mutate({ ids: leadsFor[change.action].map((lead) => lead.id), ...change });

  // Some stages need a reason or a value first
  function changeStage(stage) {
    const mustAsk = needsLostReason(stage) || (needsExpectedValue(stage) && lacksValue);
    if (mustAsk) setAsking({ action: "stage", value: stage });
    else changeLeads({ action: "stage", value: stage });
  }

  const moreOptions = [
    updatable.length > 0 && { value: "tag", label: "Add a tag" },
    can("leads.import") && { value: "export", label: `Export ${countLeads(count)}` },
    deletable.length > 0 && { value: "delete", label: `Delete ${countLeads(deletable.length)}` },
  ].filter(Boolean);

  return (
    // On a phone the number and Clear are one row, the actions two by two below it
    <div className="flex w-screen max-w-full flex-wrap items-center gap-2 sm:contents">
      <LeadsSelectedCount selection={selection} matchingCount={matchingCount} changeableCount={changeable.length} />
      <div className="order-1 grid w-full grid-cols-2 gap-2 sm:contents [&>:last-child:nth-child(odd)]:col-span-2">
        {showDeleted ? (
          <Button size="sm" disabled={isSaving || deletable.length === 0} onClick={() => changeLeads({ action: "restore" })}>
            <RotateCcw aria-hidden="true" /> Restore
          </Button>
        ) : (
          <>
            <LeadsBulkMenu
              label="Change stage"
              options={updatable.length > 0 ? stages.map((stage) => ({ value: stage.key, label: stage.label })) : []}
              disabled={isSaving}
              onPick={changeStage}
            />
            <LeadsBulkMenu
              label="Assign owner"
              options={can("leads.assign") ? ownerOptions : []}
              disabled={isSaving}
              onPick={(ownerId) => setAsking({ action: "owner", value: ownerId })}
            />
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
        count={leadsFor[asking?.action]?.length ?? count}
        lacksValue={lacksValue}
        isSaving={isSaving}
        onClose={() => setAsking(null)}
        onConfirm={(extras) => changeLeads({ ...asking, ...extras })}
      />
    </div>
  );
}
