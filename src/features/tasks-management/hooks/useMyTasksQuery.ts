import { useCallback, useMemo } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { VIEW_AS_PARAM } from "@/features/tasks-management/constants/myTasks";
import { TASKS_CHANGED_EVENTS } from "@/features/tasks-management/constants/taskEvents";
import { useTaskRealtime } from "@/features/tasks-management/hooks/useTaskRealtime";
import type { Task } from "@/features/tasks-management/types/types";
import { isPersonsTask } from "@/features/tasks-management/utils/myTasks";
import { fetchMyTasksWork } from "@/services/tasks/myTasksService";
import { useFetch } from "@/shared/hooks/useFetch";
import { useUrlParam } from "@/shared/hooks/useUrlParam";
import { useWindowEvents } from "@/shared/hooks/useWindowEvents";
import { isAdminOrManagerRole } from "@/shared/utils/rbac";

const NO_TASKS: Task[] = [];

/** One person's tasks and subtasks; admins and managers can view as a teammate. */
export function useMyTasksQuery() {
  const { teamRole, teamMemberId } = useAuth();
  const canViewAs = isAdminOrManagerRole(teamRole);
  const [viewAs, setViewAs] = useUrlParam<string>(VIEW_AS_PARAM, "");
  const personId = (canViewAs && viewAs) || teamMemberId || "";

  const { data, isLoading, error, setError, reload } = useFetch(fetchMyTasksWork, NO_TASKS);
  const reloadOnEvent = useCallback(() => void reload(), [reload]);
  useWindowEvents(TASKS_CHANGED_EVENTS, reloadOnEvent);
  useTaskRealtime({ onTaskChange: reloadOnEvent });
  const tasks = useMemo(() => data.filter((task) => isPersonsTask(task, personId)), [data, personId]);
  const selfId = teamMemberId ?? "";

  return {
    tasks,
    isLoading,
    error,
    setError,
    reload,
    viewAs: canViewAs ? { value: personId, selfId, onChange: setViewAs } : null,
  };
}
