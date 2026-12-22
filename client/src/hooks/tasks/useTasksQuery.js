import { useCallback } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import { TASKS_CHANGED_EVENTS } from "@/constants/tasks/taskEvents";
import { useTaskRealtime } from "@/hooks/tasks/useTaskRealtime";
import { fetchTasksForMember } from "@/services/tasks/tasksService";
import { useFetch } from "@/hooks/shared/useFetch";
import { useWindowEvents } from "@/hooks/shared/useWindowEvents";

export function useTasksQuery() {
  const { teamRole, teamMemberId } = useAuth();

  const load = useCallback(
    () => fetchTasksForMember(teamRole, teamMemberId),
    [teamRole, teamMemberId],
  );

  const { data, isLoading, error, setError, reload } = useFetch(
    load,
    [],
  );

  const reloadOnEvent = useCallback(() => void reload(), [reload]);
  useWindowEvents(TASKS_CHANGED_EVENTS, reloadOnEvent);
  useTaskRealtime({ onTaskChange: reloadOnEvent });

  return {
    tasks: data,
    isLoading,
    error,
    setError,
    reload,
  };
}
