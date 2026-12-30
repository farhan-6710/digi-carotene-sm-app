import { useMutation, useQueryClient } from "@tanstack/react-query";

import { CrmSettingsCard } from "@/components/crm/settings/CrmSettingsCard";
import { PipelineStageRow } from "@/components/crm-settings/PipelineStageRow";
import { SaveSettingsButtons } from "@/components/crm/settings/SaveSettingsButtons";
import { SortableList } from "@/components/shared/SortableList";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { updateCrmSettings } from "@/services/crm-settings/crmSettingsService";
import { showToast } from "@/utils/shared/showToast";

// The stages of the pipeline: their name, order, win chance and whether they are columns of the Leads board.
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
      description="Set the win chance of each stage to see what your open leads are likely worth. Turn off “Show on Leads board” to hide a stage there; its leads stay in the Leads list."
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
      <SortableList
        items={stages}
        getId={(stage) => stage.key}
        getLabel={(stage) => stage.label}
        canSort={!readOnly}
        disabled={saveMutation.isPending}
        onSort={onChange}
        renderRow={(stage) => (
          <PipelineStageRow
            stage={stage}
            readOnly={readOnly}
            disabled={saveMutation.isPending}
            onChange={(change) => changeStage(stage.key, change)}
          />
        )}
      />
    </CrmSettingsCard>
  );
}
