import { useMemo } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { VIEW_AS_PARAM } from "@/features/tasks-management/constants/myTasks";
import type { Task } from "@/features/tasks-management/types/types";
import { buildMyTaskSections } from "@/features/tasks-management/utils/myTaskSections";
import { fetchOpenWork } from "@/services/tasks/tasksService";
import { useFetch } from "@/shared/hooks/useFetch";
import { useUrlParam } from "@/shared/hooks/useUrlParam";
import { isAdminOrManagerRole } from "@/shared/utils/rbac";

const NO_TASKS: Task[] = [];

export function useMyTasks() {
  const { teamRole, teamMemberId } = useAuth();
  const canViewAs = isAdminOrManagerRole(teamRole);
  const [viewAs, setViewAs] = useUrlParam<string>(VIEW_AS_PARAM, "");
  const personId = (canViewAs && viewAs) || teamMemberId || "";

  const { data, isLoading, error, setError, reload } = useFetch(fetchOpenWork, NO_TASKS);
  const sections = useMemo(() => buildMyTaskSections(data, personId, new Date()), [data, personId]);

  return { sections, personId, canViewAs, setViewAs, isLoading, error, setError, reload };
}
