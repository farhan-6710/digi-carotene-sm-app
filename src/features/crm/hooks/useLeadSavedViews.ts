import { useCallback, useState } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import type { CrmSavedView } from "@/features/crm/types/settingsTypes";
import { createSavedView, deleteSavedView, fetchSavedViews } from "@/services/crm/crmPreferencesService";
import { useFetch } from "@/shared/hooks/useFetch";
import { showToast } from "@/shared/utils/showToast";

/** The signed-in user's saved filter views (`crm_saved_views`). */
export function useLeadSavedViews() {
  const { teamMemberId } = useAuth();
  const load = useCallback(() => fetchSavedViews(), []);
  const { data: views, reload } = useFetch<CrmSavedView[]>(load, []);
  const [isSaving, setIsSaving] = useState(false);

  const run = async (action: () => Promise<void>, success: string): Promise<boolean> => {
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
    saveView: (name: string, query: string) =>
      teamMemberId
        ? run(() => createSavedView(teamMemberId, name, query), `View "${name.trim()}" saved.`)
        : Promise.resolve(false),
    deleteView: (view: CrmSavedView) =>
      run(() => deleteSavedView(view.id), `View "${view.name}" deleted.`),
  };
}
