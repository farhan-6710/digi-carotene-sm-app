import { useMutation, useQueryClient } from "@tanstack/react-query";

import { ComboBox } from "@/components/shared/ComboBox";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useCrmConfig } from "@/hooks/crm/useCrmConfig";
import { updateCrmSettings } from "@/services/crm/crmSettingsService";
import { showToast } from "@/utils/shared/showToast";

// Picks who gets a new lead when no rule matches. A choice is saved at once
export function FallbackOwnerField({ options, isLoading, readOnly }) {
  const queryClient = useQueryClient();
  const { settings } = useCrmConfig();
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

  return (
    <div className="mb-4 max-w-sm space-y-2">
      <span className="block text-xs font-semibold text-muted-foreground">Fallback owner *</span>
      <ComboBox
        value={ownerId ?? ""}
        onChange={(newOwnerId) => newOwnerId && saveMutation.mutate(newOwnerId)}
        options={options}
        isLoading={isLoading}
        disabled={readOnly || saveMutation.isPending}
        mode="value"
        placeholder="Select fallback owner"
        listTitle="Select fallback owner"
      />
      {!ownerId ? (
        <p className="text-xs text-amber-700 dark:text-amber-300">
          Not set — unmatched leads go to the first admin until you pick one.
        </p>
      ) : null}
    </div>
  );
}
