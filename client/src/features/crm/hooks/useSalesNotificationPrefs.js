import { useCallback, useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { fetchCrmUserPreferences, saveCrmUserPreferences } from "@/services/crm/crmPreferencesService";
import { useFetch } from "@/shared/hooks/useFetch";
import { showToast } from "@/shared/utils/showToast";

/** Same defaults as the `crm_user_preferences` columns (migration 104). */
const DEFAULT_PREFS = {
  new_lead_assigned: true,
};

export function useSalesNotificationPrefs() {
  const { teamMemberId } = useAuth();
  const [savingKey, setSavingKey] = useState(null);
  const load = useCallback(async () => {
    const prefs = await fetchCrmUserPreferences();
    return prefs ?? DEFAULT_PREFS;
  }, []);
  const { data, setData, isLoading, error, reload } = useFetch(load, DEFAULT_PREFS);

  const toggle = useCallback(
    async (key, enabled) => {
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
