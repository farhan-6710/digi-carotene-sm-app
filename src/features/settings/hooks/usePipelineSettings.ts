import { useCallback, useState } from "react";

import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { StageConfigItem } from "@/features/crm/types/settingsTypes";
import { moveItem } from "@/features/settings/utils/crmSettingsUtils";
import { updateCrmSettings } from "@/services/crm/crmSettingsService";
import { showToast } from "@/shared/utils/showToast";

/** Draft of stage labels/order/visibility; saved as `crm_settings.stage_config`. */
export function usePipelineSettings() {
  const { stages, reload } = useCrmConfig();
  const [draft, setDraft] = useState<StageConfigItem[]>(stages);
  const [isSaving, setIsSaving] = useState(false);
  const isDirty = JSON.stringify(draft) !== JSON.stringify(stages);

  const rename = useCallback((index: number, label: string) => {
    setDraft((current) =>
      current.map((item, i) => (i === index ? { ...item, label } : item)),
    );
  }, []);

  const toggleVisible = useCallback((index: number) => {
    setDraft((current) =>
      current.map((item, i) => (i === index ? { ...item, visible: !item.visible } : item)),
    );
  }, []);

  const move = useCallback((index: number, direction: -1 | 1) => {
    setDraft((current) => moveItem(current, index, direction));
  }, []);

  const save = useCallback(async () => {
    if (draft.some((item) => !item.label.trim())) {
      showToast("error", "Every stage needs a label.");
      return;
    }
    setIsSaving(true);
    try {
      const stageConfig = draft.map((item) => ({ ...item, label: item.label.trim() }));
      await updateCrmSettings({ stage_config: stageConfig });
      showToast("success", "Pipeline saved.");
      await reload();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to save pipeline.");
    } finally {
      setIsSaving(false);
    }
  }, [draft, reload]);

  return {
    draft,
    isDirty,
    isSaving,
    rename,
    toggleVisible,
    move,
    save,
  };
}
