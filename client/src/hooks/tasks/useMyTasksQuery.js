import { useCallback, useMemo } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import { VIEW_AS_PARAM } from "@/constants/tasks/myTasks";
import { TASKS_CHANGED_EVENTS } from "@/constants/tasks/taskEvents";
import { useTaskRealtime } from "@/hooks/tasks/useTaskRealtime";
import { isPersonsTask } from "@/utils/tasks/myTasks";
import { fetchMyTasksWork } from "@/services/tasks/myTasksService";
import { useFetch } from "@/hooks/shared/useFetch";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { useWindowEvents } from "@/hooks/shared/useWindowEvents";
import { isAdminOrManagerRole } from "@/utils/shared/rbac";

const NO_TASKS = [];

/** One person's tasks and subtasks; admins and managers can view as a teammate. */
export function useMyTasksQuery() {
  const { teamRole, teamMemberId } = useAuth();
  const canViewAs = isAdminOrManagerRole(teamRole);
  const [viewAs, setViewAs] = useUrlParam(VIEW_AS_PARAM, "");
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
