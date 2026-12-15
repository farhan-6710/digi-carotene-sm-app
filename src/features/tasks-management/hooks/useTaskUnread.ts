import { useCallback, useEffect, useState } from "react";

import { COMMENTS_CHANGED_EVENT, TASKS_CHANGED_EVENTS } from "@/features/tasks-management/constants/taskEvents";
import { fetchUnreadBatched } from "@/services/tasks/taskReadsService";
import { useWindowEvents } from "@/shared/hooks/useWindowEvents";

const RELOAD_EVENTS = [...TASKS_CHANGED_EVENTS, COMMENTS_CHANGED_EVENT] as const;

/** Unread comments of a task for a list row. Rows asking together share one query. Failures show no badge. */
export function useTaskUnread(taskId: string): number {
  const [unread, setUnread] = useState(0);
  const load = useCallback(() => {
    fetchUnreadBatched(taskId).then(setUnread, () => setUnread(0));
  }, [taskId]);

  useEffect(load, [load]);
  useWindowEvents(RELOAD_EVENTS, load);
  return unread;
}
