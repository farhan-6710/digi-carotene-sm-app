import { useCallback } from "react";

import { useAuth } from "@/hooks/auth/useAuth";
import { canClientAccessTask } from "@/utils/tasks/taskAccessUtils";
import { getSubtaskById } from "@/services/tasks/subtasksService";
import { fetchTaskById } from "@/services/tasks/tasksService";
import { useFetch } from "@/hooks/shared/useFetch";

const EMPTY = { parentTask: null, subtask: null };

export function useClientSubtaskDetailQuery(taskId, subtaskId) {
  const { clientId } = useAuth();

  const load = useCallback(async () => {
    if (!taskId || !subtaskId || !clientId) return EMPTY;

    const parentTask = await fetchTaskById(taskId);
    if (!parentTask || !canClientAccessTask(parentTask, clientId)) {
      return EMPTY;
    }

    const subtask = await getSubtaskById(subtaskId);
    if (subtask.parent_task_id !== parentTask.id) return EMPTY;

    return { parentTask, subtask };
  }, [clientId, subtaskId, taskId]);

  const { data, isLoading, error, setError, reload } = useFetch(load, EMPTY);

  return {
    parentTask: data.parentTask,
    subtask: data.subtask,
    isLoading,
    error,
    setError,
    reload,
  };
}
