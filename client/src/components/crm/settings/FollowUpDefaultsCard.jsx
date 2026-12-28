import { useMutation, useQueryClient } from "@tanstack/react-query";

import { CrmSettingsCard } from "@/components/crm/settings/CrmSettingsCard";
import { SaveSettingsButtons } from "@/components/crm/settings/SaveSettingsButtons";
import { FOLLOW_UP_DEFAULT_FIELDS } from "@/constants/crm/crmSettings";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { updateCrmSettings } from "@/services/crm/crmSettingsService";
import { toFollowUpDefaults } from "@/utils/crm/crmSettingsUtils";
import { showToast } from "@/utils/shared/showToast";

// The three numbers behind follow-ups: the next step, the calls without an answer and when a lead goes cold.
// draft: only the changed fields, as they were typed
export function FollowUpDefaultsCard({ readOnly, draft, hasUnsavedChanges, onChange }) {
  const queryClient = useQueryClient();
  const { settings } = useCrmConfig();

  // Save the numbers using the CRM settings API
  const saveMutation = useMutation({
    mutationFn: () => updateCrmSettings(toFollowUpDefaults(draft)),
    onSuccess: (savedSettings) => {
      showToast("success", "Follow-up defaults saved.");
      // Show the saved numbers at once, also when loading them again fails
      queryClient.setQueryData(QUERY_KEYS.CRM_SETTINGS, (current) => ({ ...current, settings: savedSettings }));
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CRM_SETTINGS });
      onChange({});
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <CrmSettingsCard
      title="Follow-up defaults"
      description="Choose when your team contacts a lead again, and when a lead counts as cold."
      actions={
        readOnly ? null : (
          <SaveSettingsButtons
            hasUnsavedChanges={hasUnsavedChanges}
            isSaving={saveMutation.isPending}
            onSave={() => saveMutation.mutate()}
            onUndo={() => onChange({})}
          />
        )
      }
    >
      <div className="divide-y">
        {FOLLOW_UP_DEFAULT_FIELDS.map(({ name, label, hint, unit, min, max }) => (
          <label key={name} className="flex items-center justify-between gap-4 py-2.5">
            <span className="min-w-0">
              <span className="block font-medium">{label}</span>
              <span className="block text-xs text-muted-foreground">{hint}</span>
            </span>
            {readOnly ? (
              <span className="shrink-0 tabular-nums">
                {settings[name]} {unit}
              </span>
            ) : (
              <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                <input
                  type="number"
                  min={min}
                  max={max}
                  inputMode="numeric"
                  value={draft[name] ?? settings[name]}
                  onChange={(event) => onChange({ ...draft, [name]: event.target.value })}
                  disabled={saveMutation.isPending}
                  className={`${formFieldClassName} mt-0! w-18!`}
                />
                <span className="w-10">{unit}</span>
              </span>
            )}
          </label>
        ))}
      </div>
    </CrmSettingsCard>
  );
}
