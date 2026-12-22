import { useEffect, useRef, useState } from "react";

import { COMMENTS_CHANGED_EVENT } from "@/features/tasks-management/constants/taskEvents";
import { MARK_READ_DELAY_MS } from "@/features/tasks-management/constants/taskRealtime";
import { firstUnreadCommentId } from "@/features/tasks-management/utils/taskUnread";
import { fetchLastReadAt, markCommentsRead } from "@/services/tasks/taskReadsService";

/**
 * Marks the task's comments read (debounced) while they are shown, and returns the first comment that was
 * unread when the task was opened. That id stays fixed for this open so the view can scroll to it once.
 */
export function useTaskCommentReads({ taskId, teamMemberId, messages, enabled }) {
  const [read, setRead] = useState(null);
  const [firstUnreadId, setFirstUnreadId] = useState(null);
  const decided = useRef(null);

  useEffect(() => {
    if (!enabled || !teamMemberId) return;
    let cancelled = false;
    fetchLastReadAt(taskId, teamMemberId).then(
      (lastReadAt) => !cancelled && setRead({ taskId, lastReadAt }),
      () => !cancelled && setRead({ taskId, lastReadAt: null }),
    );
    return () => {
      cancelled = true;
    };
  }, [enabled, taskId, teamMemberId]);

  const ready = read?.taskId === taskId && messages.length > 0;
  useEffect(() => {
    if (!ready || decided.current === taskId) return;
    decided.current = taskId;
    setFirstUnreadId(firstUnreadCommentId({ messages, lastReadAt: read.lastReadAt, teamMemberId }));
  }, [messages, read, ready, taskId, teamMemberId]);

  const messageCount = messages.length;
  useEffect(() => {
    if (!enabled || !teamMemberId || read?.taskId !== taskId) return;
    const timer = setTimeout(() => {
      markCommentsRead(taskId, teamMemberId).then(
        () => window.dispatchEvent(new Event(COMMENTS_CHANGED_EVENT)),
        () => undefined, // a missed read only leaves a badge a little longer
      );
    }, MARK_READ_DELAY_MS);
    return () => clearTimeout(timer);
  }, [enabled, messageCount, read?.taskId, taskId, teamMemberId]);

  return firstUnreadId;
}
