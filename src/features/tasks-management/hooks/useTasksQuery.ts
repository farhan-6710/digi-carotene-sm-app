import { useCallback } from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";
import { TASKS_CHANGED_EVENTS } from "@/features/tasks-management/constants/taskEvents";
import { useTaskRealtime } from "@/features/tasks-management/hooks/useTaskRealtime";
import type { Task } from "@/features/tasks-management/types/types";
import { fetchTasksForMember } from "@/services/tasks/tasksService";
import { useFetch } from "@/shared/hooks/useFetch";
import { useWindowEvents } from "@/shared/hooks/useWindowEvents";

export function useTasksQuery() {
  const { teamRole, teamMemberId } = useAuth();

  const load = useCallback(
    () => fetchTasksForMember(teamRole, teamMemberId),
    [teamRole, teamMemberId],
  );

  const { data, isLoading, error, setError, reload } = useFetch<Task[]>(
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
