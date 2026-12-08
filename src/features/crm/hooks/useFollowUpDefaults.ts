import { useCallback, useState } from "react";

import { useCrmConfig } from "@/features/crm/providers/crmConfigContext";
import type { FollowUpDefaultsValues } from "@/features/crm/types/settingsTypes";
import { validateFollowUpDefaults } from "@/features/crm/utils/crmSettingsUtils";
import { updateCrmSettings } from "@/services/crm/crmSettingsService";
import { showToast } from "@/shared/utils/showToast";

export function useFollowUpDefaults() {
  const { settings, reload } = useCrmConfig();
  const [values, setValues] = useState<FollowUpDefaultsValues>({
    offsetDays: String(settings.follow_up_offset_days),
    nudgeAttempts: String(settings.no_answer_nudge_attempts),
    coldDays: String(settings.cold_after_days),
  });
  const [isSaving, setIsSaving] = useState(false);
  const isDirty =
    values.offsetDays !== String(settings.follow_up_offset_days) ||
    values.nudgeAttempts !== String(settings.no_answer_nudge_attempts) ||
    values.coldDays !== String(settings.cold_after_days);

  const onFieldChange = useCallback((field: keyof FollowUpDefaultsValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
  }, []);

  const save = useCallback(async () => {
    const validationError = validateFollowUpDefaults(values);
    if (validationError) {
      showToast("error", validationError);
      return;
    }
    setIsSaving(true);
    try {
      await updateCrmSettings({
        follow_up_offset_days: Number(values.offsetDays),
        no_answer_nudge_attempts: Number(values.nudgeAttempts),
        cold_after_days: Number(values.coldDays),
      });
      showToast("success", "Follow-up defaults saved.");
      await reload();
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Failed to save defaults.");
    } finally {
      setIsSaving(false);
    }
  }, [reload, values]);

  return { values, isDirty, isSaving, onFieldChange, save };
}
