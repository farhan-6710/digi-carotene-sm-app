import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { CrmSettingsCard } from "@/components/crm/settings/CrmSettingsCard";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { Switch } from "@/components/ui/switch";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { fetchCrmPreferences, updateCrmPreferences } from "@/services/crm/crmPreferencesService";
import { showToast } from "@/utils/shared/showToast";

// The CRM alerts that the signed-in member gets
export function SalesNotificationsCard() {
  const queryClient = useQueryClient();
  const { teamMemberId } = useAuth();

  // Fetch the member's own preferences using the CRM preferences API
  const preferences = useQuery({ queryKey: QUERY_KEYS.CRM_PREFERENCES, queryFn: fetchCrmPreferences });

  // Save the switch using the CRM preferences API
  const saveMutation = useMutation({
    mutationFn: (isOn) => updateCrmPreferences({ new_lead_assigned: isOn }),
    onSuccess: (savedPreferences) => {
      showToast("success", "Alert saved.");
      queryClient.setQueryData(QUERY_KEYS.CRM_PREFERENCES, savedPreferences);
    },
    onError: (error) => showToast("error", error.message),
  });
  // While it saves, the switch already shows the new choice
  const isOn = saveMutation.isPending ? saveMutation.variables : preferences.data?.new_lead_assigned;

  return (
    <CrmSettingsCard title="My alerts" description="Only for you. Everyone chooses their own.">
      {preferences.isPending ? <RowsSkeleton rows={1} /> : null}
      {preferences.error ? (
        <ErrorBanner message={preferences.error.message} onRetry={() => void preferences.refetch()} />
      ) : null}

      {preferences.data ? (
        <label className="flex cursor-pointer items-center justify-between gap-4 py-2.5">
          <span className="min-w-0">
            <span className="block font-medium">New lead for me</span>
            <span className="block text-xs text-muted-foreground">Tell me when a lead is given to me.</span>
          </span>
          <Switch
            checked={isOn}
            disabled={saveMutation.isPending || !teamMemberId}
            onCheckedChange={(checked) => saveMutation.mutate(checked)}
          />
        </label>
      ) : null}
    </CrmSettingsCard>
  );
}
