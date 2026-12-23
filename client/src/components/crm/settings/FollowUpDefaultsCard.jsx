import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { CrmSettingsCard } from "@/components/crm/settings/CrmSettingsCard";
import { Button } from "@/components/ui/button";
import { FOLLOW_UP_DEFAULT_FIELDS } from "@/constants/crm/crmSettings";
import { formFieldClassName } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { updateCrmSettings } from "@/services/crm/crmSettingsService";
import { toFollowUpDefaults } from "@/utils/crm/crmSettingsUtils";
import { showToast } from "@/utils/shared/showToast";

// The three numbers behind follow-ups: the next step, the "No answer" nudge and when a lead goes cold
export function FollowUpDefaultsCard({ readOnly }) {
  const queryClient = useQueryClient();
  const { settings } = useCrmConfig();
  // Only the fields that were changed but not saved yet, as they were typed
  const [draft, setDraft] = useState({});
  const hasUnsavedChanges = FOLLOW_UP_DEFAULT_FIELDS.some(
    ({ name }) => draft[name] !== undefined && draft[name] !== String(settings[name]),
  );

  // Save the numbers using the CRM settings API
  const saveMutation = useMutation({
    mutationFn: () => updateCrmSettings(toFollowUpDefaults(draft)),
    onSuccess: (savedSettings) => {
      showToast("success", "Follow-up defaults saved.");
      // Show the saved numbers at once, also when loading them again fails
      queryClient.setQueryData(QUERY_KEYS.CRM_SETTINGS, (current) => ({ ...current, settings: savedSettings }));
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CRM_SETTINGS });
      setDraft({});
    },
    onError: (error) => showToast("error", error.message),
  });

  return (
    <CrmSettingsCard
      title="Follow-up defaults"
      description="Next-step date offered when saving a lead, the 'No answer' nudge, and when an untouched lead counts as going cold."
      actions={
        readOnly ? null : (
          <Button
            type="button"
            disabled={!hasUnsavedChanges || saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
          >
            {saveMutation.isPending ? <LoadingSpinner size="sm" className="text-current" /> : null}
            {saveMutation.isPending ? "Saving..." : "Save defaults"}
          </Button>
        )
      }
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {FOLLOW_UP_DEFAULT_FIELDS.map(({ name, label, min, max }) => (
          <label key={name} className="block text-xs font-semibold text-muted-foreground">
            {label}
            <input
              type="number"
              min={min}
              max={max}
              value={draft[name] ?? settings[name]}
              onChange={(event) => setDraft({ ...draft, [name]: event.target.value })}
              disabled={readOnly || saveMutation.isPending}
              className={formFieldClassName}
            />
          </label>
        ))}
      </div>
    </CrmSettingsCard>
  );
}
