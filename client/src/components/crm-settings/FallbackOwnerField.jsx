import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ComboBox } from "@/components/shared/ComboBox";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmSettings } from "@/hooks/crm-settings/useCrmSettings";
import { updateCrmSettings } from "@/services/crm-settings/crmSettingsService";
import { showToast } from "@/utils/shared/showToast";

// Picks who gets a new lead when no rule matches. A choice is saved at once
export function FallbackOwnerField({ options, isLoading, readOnly }) {
  const queryClient = useQueryClient();
  const { settings } = useCrmSettings();
  const ownerId = settings.fallback_owner_id;

  // Save the owner using the CRM settings API
  const saveMutation = useMutation({
    mutationFn: (newOwnerId) => updateCrmSettings({ fallback_owner_id: newOwnerId }),
    onSuccess: (savedSettings) => {
      showToast("success", "Fallback owner saved.");
      // Show the new owner at once, also when loading it again fails
      queryClient.setQueryData(QUERY_KEYS.CRM_SETTINGS, (current) => ({ ...current, settings: savedSettings }));
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CRM_SETTINGS });
    },
    onError: (error) => showToast("error", error.message),
  });

  const ownerName = options.find((option) => option.value === ownerId)?.label;

  return (
    <div className="mb-2 max-w-sm space-y-2 pb-2">
      <span className={FIELD_LABEL_CLASS}>Fallback owner *</span>
      {readOnly ? (
        <p className="font-semibold">{isLoading ? "Loading…" : (ownerName ?? "—")}</p>
      ) : (
        <ComboBox
          value={ownerId ?? ""}
          onChange={(newOwnerId) => newOwnerId && saveMutation.mutate(newOwnerId)}
          options={options}
          isLoading={isLoading}
          disabled={saveMutation.isPending}
          placeholder="Select fallback owner"
          listTitle="Select fallback owner"
        />
      )}
      <p className="text-xs text-muted-foreground">
        {ownerId
          ? "Gets a new lead when no rule fits."
          : "Not set. When no rule fits, a new lead goes to the first admin until somebody is picked."}
      </p>
    </div>
  );
}
