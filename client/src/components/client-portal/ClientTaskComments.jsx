import { useQuery } from "@tanstack/react-query";

import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RowsSkeleton } from "@/components/shared/RowsSkeleton";
import { TaskChat } from "@/components/tasks/TaskChat";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { useTaskChat } from "@/hooks/tasks/useTaskChat";
import { fetchTaskComments } from "@/services/tasks/taskCommentsService";
import { fetchSubtasks } from "@/services/tasks/taskPageService";

const NO_SUBTASKS = [];

// The chat of a task in the client portal
export function ClientTaskComments({ task }) {
  const { clientId } = useAuth();

  // Fetch the comments, still straight from Supabase, and the subtasks, which a comment can mention
  const commentsQuery = useQuery({
    queryKey: QUERY_KEYS.TASK_COMMENTS(task.id),
    queryFn: () => fetchTaskComments(task.id),
  });
  const subtasksQuery = useQuery({ queryKey: QUERY_KEYS.SUBTASKS(task.id), queryFn: () => fetchSubtasks(task.id) });
  const { threadProps } = useTaskChat({ task, reload: commentsQuery.refetch });

  if (commentsQuery.isPending) return <RowsSkeleton rows={4} />;

  return (
    <div className="space-y-3">
      {commentsQuery.isError ? (
        <ErrorBanner message={commentsQuery.error.message} onRetry={() => void commentsQuery.refetch()} />
      ) : null}
      {commentsQuery.data ? (
        <TaskChat
          messages={commentsQuery.data}
          currentTeamMemberId={null}
          currentClientId={clientId}
          subtasks={subtasksQuery.data ?? NO_SUBTASKS}
          {...threadProps}
          onRefresh={() => void commentsQuery.refetch()}
          isRefreshing={commentsQuery.isRefetching}
        />
      ) : null}
    </div>
  );
}
