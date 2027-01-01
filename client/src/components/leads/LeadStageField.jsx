import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";

import { LeadStageLabel } from "@/components/leads/LeadStageLabel";
import { LeadStageChangeDialog } from "@/components/leads/LeadStageChangeDialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { updateLeadStage } from "@/services/leads/leadsService";
import { missingStageFields } from "@/utils/leads/leadStageRules";
import { showToast } from "@/utils/shared/showToast";

// The stage of a lead. Picking another one saves it, after asking for the reason or value that the stage needs.
// Without canEdit, such as for a converted lead, it is only text
export function LeadStageField({ lead, canEdit }) {
  const queryClient = useQueryClient();
  const { stages, stageLabel } = useCrmSettings();
  const [askingStage, setAskingStage] = useState(null); // the stage that needs a reason or a value first

  // Save the stage using the leads API
  const stageMutation = useMutation({
    mutationFn: ({ stage, extras }) => updateLeadStage(lead.id, { stage, ...extras }),
    onSuccess: (_lead, { stage }) => {
      showToast("success", `Moved to ${stageLabel(stage)}.`);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS });
      setAskingStage(null);
    },
    onError: (error) => showToast("error", error.message),
  });

  if (!canEdit) return <LeadStageLabel stage={lead.stage} />;

  function changeStage(stage) {
    const { lostReason, expectedValue } = missingStageFields(lead, stage);
    if (lostReason || expectedValue) setAskingStage(stage);
    else stageMutation.mutate({ stage });
  }

  const missing = askingStage ? missingStageFields(lead, askingStage) : {};

  return (
    <>
      <Select
        value={stageMutation.isPending ? stageMutation.variables.stage : lead.stage}
        disabled={stageMutation.isPending}
        onValueChange={changeStage}
      >
        <SelectTrigger className="w-full" aria-label="Stage">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {stages.map((stage) => (
            <SelectItem key={stage.key} value={stage.key}>
              <LeadStageLabel stage={stage.key} />
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <AnimatePresence>
        {askingStage ? (
          <LeadStageChangeDialog
            stage={askingStage}
            count={1}
            askLostReason={missing.lostReason}
            askExpectedValue={missing.expectedValue}
            isSaving={stageMutation.isPending}
            onCancel={() => setAskingStage(null)}
            onConfirm={(extras) => stageMutation.mutate({ stage: askingStage, extras })}
          />
        ) : null}
      </AnimatePresence>
    </>
  );
}
