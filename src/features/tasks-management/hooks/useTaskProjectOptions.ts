import { useCallback, useMemo } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import type { TaskProjectOption } from "@/features/tasks-management/types/taskSelects";
import { buildTaskProjectOptions } from "@/features/tasks-management/utils/taskProjectOptionUtils";
import { fetchDevProjectsScoped } from "@/services/projects/devProjectsService";
import { fetchOtherProjectsScoped } from "@/services/projects/otherProjectsService";
import { fetchProjectsScoped } from "@/services/projects/projectsService";
import { LIST_LOAD_ERROR_TOAST } from "@/shared/constants/toastStyles";
import { useLazyEntityList } from "@/shared/hooks/useLazyEntityList";
import { showToast } from "@/shared/utils/showToast";

/** Projects the user can raise tasks on. Loads on first open (or at once with `preload`). */
export function useTaskProjectOptions(preload: boolean) {
  const { teamRole, teamMemberId } = useAuth();

  // Each kind fails on its own, so one broken list still leaves the others; the failure is toasted.
  const loadOptions = useCallback(async (): Promise<TaskProjectOption[]> => {
    const orNone = <T,>(load: Promise<T[]>) =>
      load.catch(() => {
        showToast("error", LIST_LOAD_ERROR_TOAST.message, { id: LIST_LOAD_ERROR_TOAST.id });
        return [] as T[];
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
    resolveClientId: (projectKey: string) => clientIdByKey.get(projectKey) ?? null,
  };
}
