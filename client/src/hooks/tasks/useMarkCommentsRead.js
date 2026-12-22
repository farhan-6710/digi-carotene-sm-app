import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { MARK_READ_DELAY_MS } from "@/constants/tasks/unreadComments";
import { useAuth } from "@/hooks/auth/useAuth";
import { fetchLastRead, markCommentsRead } from "@/services/tasks/taskCommentsService";
import { firstUnreadCommentId } from "@/utils/tasks/taskUnread";

// Marks the comments of an open task as read while they are shown. Returns the id of the first comment that was unread
// when the task was opened. It stays the same, so the chat scrolls to it once
export function useMarkCommentsRead({ taskId, messages, isShown }) {
  const queryClient = useQueryClient();
  const { teamMemberId } = useAuth();
  const [firstUnreadId, setFirstUnreadId] = useState(null);
  const isDecided = useRef(false);

  // Fetch the last read time once for each time the task is opened
  const lastReadQuery = useQuery({
    queryKey: QUERY_KEYS.LAST_READ(taskId),
    queryFn: () => fetchLastRead(taskId),
    enabled: isShown,
    staleTime: Infinity,
    gcTime: 0,
  });
  const isLastReadKnown = !lastReadQuery.isPending; // or it could not be loaded, which counts as never read
  const lastReadAt = lastReadQuery.data?.last_read_at ?? null;

  useEffect(() => {
    if (!isLastReadKnown || messages.length === 0 || isDecided.current) return;
    isDecided.current = true;
    setFirstUnreadId(firstUnreadCommentId({ messages, lastReadAt, teamMemberId }));
  }, [isLastReadKnown, lastReadAt, messages, teamMemberId]);

  // Mark them as read, then load only the numbers in the lists again. A failure only leaves a number a little longer
  const { mutate: markRead } = useMutation({
    mutationFn: () => markCommentsRead(taskId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.UNREAD_COMMENTS }),
  });

  // Again after every new comment
  const messageCount = messages.length;
  useEffect(() => {
    if (!isShown || !isLastReadKnown) return;
    const timer = setTimeout(() => markRead(), MARK_READ_DELAY_MS);
    return () => clearTimeout(timer);
  }, [isShown, isLastReadKnown, messageCount, markRead]);

  return firstUnreadId;
}
