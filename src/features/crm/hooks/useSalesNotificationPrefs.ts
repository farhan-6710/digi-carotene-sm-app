import { useCallback, useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import type { CrmUserPreferences } from "@/features/crm/types/settingsTypes";
import type { SalesNotificationKey } from "@/features/crm/types/settingsTypes";
import { fetchCrmUserPreferences, saveCrmUserPreferences } from "@/services/crm/crmPreferencesService";
import { useFetch } from "@/shared/hooks/useFetch";
import { showToast } from "@/shared/utils/showToast";

type SalesPrefs = Pick<CrmUserPreferences, SalesNotificationKey>;

/** Same defaults as the `crm_user_preferences` columns (migration 104). */
const DEFAULT_PREFS: SalesPrefs = {
  follow_up_reminders: true,
  overdue_digest: true,
  new_lead_assigned: true,
  email_reminders: false,
};

export function useSalesNotificationPrefs() {
  const { teamMemberId } = useAuth();
  const [savingKey, setSavingKey] = useState<SalesNotificationKey | null>(null);
  const load = useCallback(async (): Promise<SalesPrefs> => {
    const prefs = await fetchCrmUserPreferences();
    return prefs ?? DEFAULT_PREFS;
  }, []);
  const { data, setData, isLoading, error, reload } = useFetch<SalesPrefs>(load, DEFAULT_PREFS);

  const toggle = useCallback(
    async (key: SalesNotificationKey, enabled: boolean) => {
      if (!teamMemberId) return;
      const previous = data;
      setData({ ...data, [key]: enabled });
      setSavingKey(key);
      try {
        await saveCrmUserPreferences(teamMemberId, { [key]: enabled });
        showToast("success", "Sales notification preference saved.");
      } catch (err) {
        setData(previous);
        showToast("error", err instanceof Error ? err.message : "Failed to save preference.");
      } finally {
        setSavingKey(null);
      }
    },
    [data, setData, teamMemberId],
  );

  return { prefs: data, isLoading, error, reload, savingKey, toggle };
}
