import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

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
      showToast("success", "Sales notification preference saved.");
      queryClient.setQueryData(QUERY_KEYS.CRM_PREFERENCES, savedPreferences);
    },
    onError: (error) => showToast("error", error.message),
  });
  // While it saves, the switch already shows the new choice
  const isOn = saveMutation.isPending ? saveMutation.variables : preferences.data?.new_lead_assigned;

  return (
    <div className="rounded-2xl border border-border bg-card p-6 shadow-sm">
      <div className="border-b border-border pb-4">
        <h2 className="text-xl font-semibold text-primary">Sales notifications</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Choose which CRM reminders and alerts you receive.
        </p>
      </div>

      {preferences.isPending ? <RowsSkeleton /> : null}
      {preferences.error ? (
        <div className="pt-4">
          <ErrorBanner message={preferences.error.message} onRetry={() => void preferences.refetch()} />
        </div>
      ) : null}

      {preferences.data ? (
        <div className="flex items-start justify-between gap-4 pt-4">
          <div className="space-y-1">
            <label htmlFor="new-lead-assigned" className="text-sm font-medium text-foreground">
              New lead assigned
            </label>
            <p className="text-xs leading-relaxed text-muted-foreground">Notify me when a lead is assigned to me.</p>
          </div>
          <Switch
            id="new-lead-assigned"
            checked={isOn}
            disabled={saveMutation.isPending || !teamMemberId}
            onCheckedChange={(checked) => saveMutation.mutate(checked)}
            className="mt-0.5 shrink-0 cursor-pointer"
          />
        </div>
      ) : null}
    </div>
  );
}
