import { useCallback } from "react";

import { TASKS_CHANGED_EVENTS } from "@/constants/tasks/taskEvents";
import { fetchSubtasksForTask } from "@/services/tasks/subtasksService";
import { useFetch } from "@/hooks/shared/useFetch";
import { useWindowEvents } from "@/hooks/shared/useWindowEvents";

export function useSubtasksQuery(parentTaskId) {
  const load = useCallback(
    () =>
      parentTaskId
        ? fetchSubtasksForTask(parentTaskId)
        : Promise.resolve([]),
    [parentTaskId],
  );

  const { data, isLoading, error, setError, reload } = useFetch(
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
