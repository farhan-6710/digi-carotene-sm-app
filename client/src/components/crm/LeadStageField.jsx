import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LeadStageBadge } from "@/components/crm/LeadStageBadge";
import { LeadStageChangeDialog } from "@/components/crm/LeadStageChangeDialog";
import { ConfirmationModal } from "@/components/shared/ConfirmationModal";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LEAD_FIELD_SELECT_CLASS } from "@/constants/crm/leadList";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { cn } from "@/lib/utils";
import { updateLeadStage } from "@/services/crm/leadsService";
import { missingStageFields } from "@/utils/crm/leadStageUtils";
import { showToast } from "@/utils/shared/showToast";

// The stage of a lead. Picking another one asks first, and asks for the reason or value that the stage needs.
// A converted lead stays Won
export function LeadStageField({ lead }) {
  const queryClient = useQueryClient();
  const { stages, stageLabel } = useCrmConfig();
  const [newStage, setNewStage] = useState(null);

  // Save the stage using the leads API
  const stageMutation = useMutation({
    mutationFn: (extras) => updateLeadStage(lead.id, { stage: newStage, ...extras }),
    onSuccess: () => {
      showToast("success", "Stage updated.");
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      setNewStage(null);
    },
    onError: (error) => showToast("error", error.message),
  });

  if (lead.converted_client_id) {
    return (
      <div className="flex h-8 items-center">
        <LeadStageBadge stage={lead.stage} />
      </div>
    );
  }

  const missing = newStage ? missingStageFields(lead, newStage) : {};
  const needsMore = Boolean(missing.lostReason || missing.expectedValue);
  const newLabel = newStage ? stageLabel(newStage) : "";

  return (
    <>
      <Select value={lead.stage} onValueChange={setNewStage}>
        <SelectTrigger className={cn(LEAD_FIELD_SELECT_CLASS, "min-w-0")} aria-label="Stage">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {stages.map((stage) => (
            <SelectItem key={stage.key} value={stage.key}>{stage.label}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <LeadStageChangeDialog
        open={needsMore}
        stage={newStage}
        count={1}
        askLostReason={missing.lostReason}
        askExpectedValue={missing.expectedValue}
        isSaving={stageMutation.isPending}
        onCancel={() => setNewStage(null)}
        onConfirm={(extras) => stageMutation.mutate(extras)}
      />
      <ConfirmationModal
        open={newStage !== null && !needsMore}
        onOpenChange={() => setNewStage(null)}
        title={`Move to ${newLabel}?`}
        description={`${lead.name} will move from ${stageLabel(lead.stage)} to ${newLabel}.`}
        confirmLabel="Yes, update stage"
        loading={stageMutation.isPending}
        onConfirm={() => stageMutation.mutate()}
      />
    </>
  );
}
