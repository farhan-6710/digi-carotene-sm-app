import { useCallback, useEffect, useState } from "react";

import { TASKS_CHANGED_EVENTS } from "@/features/tasks-management/constants/taskEvents";
import { fetchBlockersBatched } from "@/services/tasks/taskDependencyService";
import { useWindowEvents } from "@/shared/hooks/useWindowEvents";

/** A task's blockers for a list row. Rows asking together share one query. Failures leave the row unlocked. */
export function useTaskBlockers(taskId) {
  const [blockers, setBlockers] = useState([]);
  const load = useCallback(() => {
    fetchBlockersBatched(taskId).then(setBlockers, () => setBlockers([]));
  }, [taskId]);

  useEffect(load, [load]);
  useWindowEvents(TASKS_CHANGED_EVENTS, load);
  return blockers;
}
