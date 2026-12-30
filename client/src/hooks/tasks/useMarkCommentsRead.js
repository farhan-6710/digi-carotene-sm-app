import { useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { markCommentsRead } from "@/services/tasks/taskCommentsService";

// A quick open and close is not a read
const MARK_READ_DELAY_MS = 1000;

// Marks the comments of an open task as read while they are shown, and again after every new comment
export function useMarkCommentsRead({ taskId, commentCount, isShown }) {
  const queryClient = useQueryClient();

  // Mark them as read, then load only the numbers in the lists again. A failure only leaves a number a little longer
  const { mutate: markRead } = useMutation({
    mutationFn: () => markCommentsRead(taskId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.UNREAD_COMMENTS }),
  });

  useEffect(() => {
    if (!isShown) return;
    const timer = setTimeout(() => markRead(), MARK_READ_DELAY_MS);
    return () => clearTimeout(timer);
  }, [isShown, commentCount, markRead]);
}
