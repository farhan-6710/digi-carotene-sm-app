import { useMutation, useQueryClient } from "@tanstack/react-query";

import { CrmSettingsCard } from "@/components/crm/settings/CrmSettingsCard";
import { PipelineStageRow } from "@/components/crm/settings/PipelineStageRow";
import { SaveSettingsButtons } from "@/components/crm/settings/SaveSettingsButtons";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { updateCrmSettings } from "@/services/crm/crmSettingsService";
import { moveItem } from "@/utils/crm/crmSettingsUtils";
import { showToast } from "@/utils/shared/showToast";

// The stages of the pipeline: their name, order, win chance and whether they are on the board.
// stages: with the changes that are not saved yet. onChange(null) goes back to the saved ones
export function PipelineSettingsCard({ readOnly, stages, hasUnsavedChanges, onChange }) {
  const queryClient = useQueryClient();

  // Save the stages using the CRM settings API
  const saveMutation = useMutation({
    mutationFn: () => updateCrmSettings({ stage_config: stages }),
    onSuccess: (settings) => {
      showToast("success", "Pipeline saved.");
      // Show the saved stages at once, also when loading them again fails
      queryClient.setQueryData(QUERY_KEYS.CRM_SETTINGS, (current) => ({ ...current, settings }));
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CRM_SETTINGS });
      onChange(null);
    },
    onError: (error) => showToast("error", error.message),
  });

  const changeStage = (key, change) =>
    onChange(stages.map((stage) => (stage.key === key ? { ...stage, ...change } : stage)));

  return (
    <CrmSettingsCard
      title="Pipeline stages"
      description="The win chance decides the likely value of open leads. A stage that is off the board keeps its leads: you still see them in the list."
      actions={
        readOnly ? null : (
          <SaveSettingsButtons
            hasUnsavedChanges={hasUnsavedChanges}
            isSaving={saveMutation.isPending}
            onSave={() => saveMutation.mutate()}
            onUndo={() => onChange(null)}
          />
        )
      }
    >
      <ul className="divide-y">
        {stages.map((stage, index) => (
          <PipelineStageRow
            key={stage.key}
            stage={stage}
            isFirst={index === 0}
            isLast={index === stages.length - 1}
            readOnly={readOnly}
            disabled={saveMutation.isPending}
            onChange={(change) => changeStage(stage.key, change)}
            onMove={(direction) => onChange(moveItem(stages, index, direction))}
          />
        ))}
      </ul>
    </CrmSettingsCard>
  );
}
