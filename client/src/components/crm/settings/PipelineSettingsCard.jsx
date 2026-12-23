import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { CrmSettingsCard } from "@/components/crm/settings/CrmSettingsCard";
import { PipelineStageRow } from "@/components/crm/settings/PipelineStageRow";
import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { updateCrmSettings } from "@/services/crm/crmSettingsService";
import { moveItem } from "@/utils/crm/crmSettingsUtils";
import { showToast } from "@/utils/shared/showToast";

// The stages of the pipeline: their label, order, win % and whether they are on the board
export function PipelineSettingsCard({ readOnly }) {
  const queryClient = useQueryClient();
  const { stages: savedStages } = useCrmConfig();
  // What was changed but not saved yet. Null means nothing, so the saved stages are shown
  const [draft, setDraft] = useState(null);
  const stages = draft ?? savedStages;
  const hasUnsavedChanges = JSON.stringify(stages) !== JSON.stringify(savedStages);

  // Save the stages using the CRM settings API
  const saveMutation = useMutation({
    mutationFn: () => updateCrmSettings({ stage_config: stages }),
    onSuccess: (settings) => {
      showToast("success", "Pipeline saved.");
      // Show the saved stages at once, also when loading them again fails
      queryClient.setQueryData(QUERY_KEYS.CRM_SETTINGS, (current) => ({ ...current, settings }));
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CRM_SETTINGS });
      setDraft(null);
    },
    onError: (error) => showToast("error", error.message),
  });

  const changeStage = (key, change) =>
    setDraft(stages.map((stage) => (stage.key === key ? { ...stage, ...change } : stage)));

  return (
    <CrmSettingsCard
      title="Pipeline"
      description="Rename and reorder stages, set the win % used for weighted pipeline value, and choose which show on the board. Stage keys never change, so reports keep working."
      actions={
        readOnly ? null : (
          <Button
            type="button"
            disabled={!hasUnsavedChanges || saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
          >
            {saveMutation.isPending ? <LoadingSpinner size="sm" className="text-current" /> : null}
            {saveMutation.isPending ? "Saving..." : "Save pipeline"}
          </Button>
        )
      }
    >
      <ul className="divide-y divide-border">
        {stages.map((stage, index) => (
          <PipelineStageRow
            key={stage.key}
            stage={stage}
            isFirst={index === 0}
            isLast={index === stages.length - 1}
            disabled={readOnly || saveMutation.isPending}
            onChange={(change) => changeStage(stage.key, change)}
            onMove={(direction) => setDraft(moveItem(stages, index, direction))}
          />
        ))}
      </ul>
    </CrmSettingsCard>
  );
}
