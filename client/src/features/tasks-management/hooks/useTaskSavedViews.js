import { useCallback, useState } from "react";
import { useSearchParams } from "react-router";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { toViewQuery } from "@/features/tasks-management/utils/taskViewQuery";
import { createTaskSavedView, deleteTaskSavedView, fetchTaskSavedViews } from "@/services/tasks/taskSavedViewsService";
import { useFetch } from "@/shared/hooks/useFetch";
import { errorMessage } from "@/shared/utils/errorMessage";
import { isAdminOrManagerRole } from "@/shared/utils/rbac";
import { showToast } from "@/shared/utils/showToast";

/** Saved views for All tasks. A view is the page's query string, so applying one just sets the URL. */
export function useTaskSavedViews() {
  const { teamMemberId, teamRole } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const load = useCallback(() => fetchTaskSavedViews(), []);
  const { data: views, reload } = useFetch(load, []);
  const [isSaving, setIsSaving] = useState(false);

  const run = async (action, success) => {
    setIsSaving(true);
    try {
      await action();
      showToast("success", success);
      await reload();
      return true;
    } catch (error) {
      showToast("error", errorMessage(error, "Something went wrong."));
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  return {
    views,
    teamMemberId,
    canDeleteShared: isAdminOrManagerRole(teamRole),
    isSaving,
    apply: (query) => setSearchParams(new URLSearchParams(query), { replace: true }),
    save: (name, shared) =>
      teamMemberId
        ? run(
            () => createTaskSavedView(teamMemberId, { name, shared, query: toViewQuery(searchParams) }),
            `View "${name.trim()}" saved.`,
          )
        : Promise.resolve(false),
    remove: (view) => run(() => deleteTaskSavedView(view.id), `View "${view.name}" deleted.`),
  };
}
