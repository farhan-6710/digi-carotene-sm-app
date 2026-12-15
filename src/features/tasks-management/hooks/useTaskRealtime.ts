import { useEffect, useRef } from "react";

import { COMMENTS_CHANGED_EVENT } from "@/features/tasks-management/constants/taskEvents";
import { REALTIME_DEBOUNCE_MS } from "@/features/tasks-management/constants/taskRealtime";
import type { TaskRealtimeTable, UseTaskRealtimeOptions } from "@/features/tasks-management/types/taskRealtime";
import { subscribeTaskRealtime } from "@/services/tasks/taskRealtimeService";

const notifyCommentsChanged = () => window.dispatchEvent(new Event(COMMENTS_CHANGED_EVENT));

/** Calls the handlers (debounced) when one task, or any task, changes in the database. Unsubscribes on unmount. */
export function useTaskRealtime({ taskId, onTaskChange, onCommentChange = notifyCommentsChanged }: UseTaskRealtimeOptions) {
  const handlers = useRef({ onTaskChange, onCommentChange });
  useEffect(() => {
    handlers.current = { onTaskChange, onCommentChange };
  });

  useEffect(() => {
    const changed = new Set<TaskRealtimeTable>();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const flush = () => {
      const tables = new Set(changed);
      changed.clear();
      timer = undefined;
      if (tables.has("tasks")) handlers.current.onTaskChange();
      if (tables.has("task_comments")) handlers.current.onCommentChange();
    };
    const unsubscribe = subscribeTaskRealtime({
      taskId,
      onChange: (table) => {
        changed.add(table);
        timer ??= setTimeout(flush, REALTIME_DEBOUNCE_MS);
      },
    });
    return () => {
      unsubscribe();
      clearTimeout(timer);
    };
  }, [taskId]);
}
