import { useQuery } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { FadeIn } from "@/components/shared/FadeIn";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { TaskChat } from "@/components/tasks/TaskChat";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useLinkedMessage } from "@/hooks/chat/useLinkedMessage";
import { useTaskChat } from "@/hooks/tasks/useTaskChat";
import { fetchTaskComments } from "@/services/tasks/taskCommentsService";
import { fetchSubtasks } from "@/services/tasks/taskPageService";

const NO_SUBTASKS = [];

// The chat of a task in the client portal
export function ClientTaskComments({ task }) {
  const { clientId } = useAuth();

  // Fetch the comments and the subtasks, which a comment can mention
  const commentsQuery = useQuery({
    queryKey: QUERY_KEYS.TASK_COMMENTS(task.id),
    queryFn: () => fetchTaskComments(task.id),
  });
  const subtasksQuery = useQuery({ queryKey: QUERY_KEYS.SUBTASKS(task.id), queryFn: () => fetchSubtasks(task.id) });
  const chatProps = useTaskChat({ task });
  const { chatRef, messageId } = useLinkedMessage(commentsQuery.isSuccess);

  if (commentsQuery.isPending) return <RowsSkeleton rows={4} />;

  return (
    <div ref={chatRef} className="space-y-3">
      {commentsQuery.isError ? (
        <ErrorBanner message={commentsQuery.error.message} onRetry={() => void commentsQuery.refetch()} />
      ) : null}
      {commentsQuery.data ? (
        <FadeIn>
          <TaskChat
            key={messageId}
            messages={commentsQuery.data}
            currentTeamMemberId={null}
            currentClientId={clientId}
            subtasks={subtasksQuery.data ?? NO_SUBTASKS}
            {...chatProps}
            onRefresh={() => void commentsQuery.refetch()}
            isRefreshing={commentsQuery.isRefetching}
            scrollToCommentId={messageId}
          />
        </FadeIn>
      ) : null}
    </div>
  );
}
