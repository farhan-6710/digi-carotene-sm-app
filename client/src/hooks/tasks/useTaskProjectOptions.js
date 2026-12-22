import { useCallback, useMemo } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import { buildTaskProjectOptions } from "@/utils/tasks/taskProjectOptionUtils";
import { fetchDevProjectsScoped } from "@/services/projects/devProjectsService";
import { fetchOtherProjectsScoped } from "@/services/projects/otherProjectsService";
import { fetchProjectsScoped } from "@/services/projects/projectsService";
import { LIST_LOAD_ERROR_TOAST } from "@/constants/shared/toastStyles";
import { useLazyEntityList } from "@/hooks/shared/useLazyEntityList";
import { showToast } from "@/utils/shared/showToast";

/** Projects the user can raise tasks on. Loads on first open (or at once with `preload`). */
export function useTaskProjectOptions(preload) {
  const { teamRole, teamMemberId } = useAuth();

  // Each kind fails on its own, so one broken list still leaves the others; the failure is toasted.
  const loadOptions = useCallback(async () => {
    const orNone = (load) =>
      load.catch(() => {
        showToast("error", LIST_LOAD_ERROR_TOAST.message, { id: LIST_LOAD_ERROR_TOAST.id });
        return [];
      });
    const [sm, dev, other] = await Promise.all([
      orNone(fetchProjectsScoped(teamRole, teamMemberId)),
      orNone(fetchDevProjectsScoped(teamRole, teamMemberId)),
      orNone(fetchOtherProjectsScoped(teamRole, teamMemberId)),
    ]);
    return buildTaskProjectOptions({ sm, dev, other });
  }, [teamMemberId, teamRole]);

  const { items, isLoading, handleOpenChange } = useLazyEntityList(loadOptions, { preload });
  const clientIdByKey = useMemo(
    () => new Map(items.map((option) => [option.value, option.clientId])),
    [items],
  );

  return {
    options: items,
    isLoading,
    handleOpenChange,
    resolveClientId: (projectKey) => clientIdByKey.get(projectKey) ?? null,
  };
}
