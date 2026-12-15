import { useCallback } from "react";

import type { Subtask } from "@/features/tasks-management/types/types";
import { TASKS_CHANGED_EVENTS } from "@/features/tasks-management/constants/taskEvents";
import { fetchSubtasksForTask } from "@/services/tasks/subtasksService";
import { useFetch } from "@/shared/hooks/useFetch";
import { useWindowEvents } from "@/shared/hooks/useWindowEvents";

export function useSubtasksQuery(parentTaskId: string) {
  const load = useCallback(
    () =>
      parentTaskId
        ? fetchSubtasksForTask(parentTaskId)
        : Promise.resolve([] as Subtask[]),
    [parentTaskId],
  );

  const { data, isLoading, error, setError, reload } = useFetch<Subtask[]>(
    load,
    [],
  );

  // A checklist item turned into a subtask announces the change.
  const reloadOnEvent = useCallback(() => void reload(), [reload]);
  useWindowEvents(TASKS_CHANGED_EVENTS, reloadOnEvent);

  return {
    subtasks: data,
    isLoading,
    error,
    setError,
    reload,
  };
}
