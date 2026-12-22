import { useCallback, useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { createSavedView, deleteSavedView, fetchSavedViews } from "@/services/crm/crmPreferencesService";
import { useFetch } from "@/shared/hooks/useFetch";
import { showToast } from "@/shared/utils/showToast";

/** The signed-in user's saved filter views (`crm_saved_views`). */
export function useLeadSavedViews() {
  const { teamMemberId } = useAuth();
  const load = useCallback(() => fetchSavedViews(), []);
  const { data: views, reload } = useFetch(load, []);
  const [isSaving, setIsSaving] = useState(false);

  const run = async (action, success) => {
    setIsSaving(true);
    try {
      await action();
      showToast("success", success);
      await reload();
      return true;
    } catch (err) {
      showToast("error", err instanceof Error ? err.message : "Something went wrong.");
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  return {
    views,
    isSaving,
    saveView: (name, query) =>
      teamMemberId
        ? run(() => createSavedView(teamMemberId, name, query), `View "${name.trim()}" saved.`)
        : Promise.resolve(false),
    deleteView: (view) =>
      run(() => deleteSavedView(view.id), `View "${view.name}" deleted.`),
  };
}
