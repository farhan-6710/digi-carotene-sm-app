import { useEffect, useRef, useState } from "react";

import { COMMENTS_CHANGED_EVENT } from "@/features/tasks-management/constants/taskEvents";
import { MARK_READ_DELAY_MS } from "@/features/tasks-management/constants/taskRealtime";
import type { UseTaskCommentReadsOptions } from "@/features/tasks-management/types/taskRealtime";
import { firstUnreadCommentId } from "@/features/tasks-management/utils/taskUnread";
import { fetchLastReadAt, markCommentsRead } from "@/services/tasks/taskReadsService";

type ReadState = { taskId: string; lastReadAt: string | null };

/**
 * Marks the task's comments read (debounced) while they are shown, and returns the first comment that was
 * unread when the task was opened. That id stays fixed for this open so the view can scroll to it once.
 */
export function useTaskCommentReads({ taskId, teamMemberId, messages, enabled }: UseTaskCommentReadsOptions) {
  const [read, setRead] = useState<ReadState | null>(null);
  const [firstUnreadId, setFirstUnreadId] = useState<string | null>(null);
  const decided = useRef<string | null>(null);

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
