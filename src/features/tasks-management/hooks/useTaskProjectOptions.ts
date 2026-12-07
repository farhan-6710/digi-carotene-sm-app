import { useCallback, useMemo } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import type { TaskProjectOption } from "@/features/tasks-management/types/taskSelects";
import { buildTaskProjectOptions } from "@/features/tasks-management/utils/taskProjectOptionUtils";
import { fetchDevProjectsScoped } from "@/services/projects/devProjectsService";
import { fetchOtherProjectsScoped } from "@/services/projects/otherProjectsService";
import { fetchProjectsScoped } from "@/services/projects/projectsService";
import { useLazyEntityList } from "@/shared/hooks/useLazyEntityList";

/** Projects the user can raise tasks on. Loads on first open (or at once with `preload`). */
export function useTaskProjectOptions(preload: boolean) {
  const { teamRole, teamMemberId } = useAuth();

  // Each kind fails on its own, so one broken list still leaves the others.
  const loadOptions = useCallback(async (): Promise<TaskProjectOption[]> => {
    const [sm, dev, other] = await Promise.all([
      fetchProjectsScoped(teamRole, teamMemberId).catch(() => []),
      fetchDevProjectsScoped(teamRole, teamMemberId).catch(() => []),
      fetchOtherProjectsScoped(teamRole, teamMemberId).catch(() => []),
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
