import { useCallback, useMemo } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import {
  DEFAULT_LEAD_COLUMNS,
  LEAD_COLUMN_IDS,
} from "@/constants/crm/leadColumns";
import { fetchCrmPreferences, updateCrmPreferences } from "@/services/crm/crmPreferencesService";
import { useFetch } from "@/hooks/shared/useFetch";
import { showToast } from "@/utils/shared/showToast";

/** Per-user list columns (`crm_user_preferences`). */
export function useLeadListPreferences() {
  const { teamMemberId } = useAuth();
  const load = useCallback(() => fetchCrmPreferences(), []);
  const { data, setData } = useFetch(load, null);

  const columns = useMemo(() => {
    const saved = (data?.lead_columns ?? []).filter((id) =>
      LEAD_COLUMN_IDS.includes(id),
    );
    const chosen = saved.length > 0 ? saved : DEFAULT_LEAD_COLUMNS;
    return LEAD_COLUMN_IDS.filter((id) => id === "name" || chosen.includes(id));
  }, [data]);

  const save = useCallback(
    async (patch) => {
      if (!teamMemberId) return;
      setData((current) => ({ ...current, ...patch }));
      try {
        await updateCrmPreferences(patch);
      } catch (err) {
        showToast("error", err instanceof Error ? err.message : "Failed to save preferences.");
      }
    },
    [teamMemberId, setData],
  );

  return {
    columns,
    saveColumns: (next) => save({ lead_columns: next }),
  };
}
