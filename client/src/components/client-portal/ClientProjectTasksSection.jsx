import { useQuery } from "@tanstack/react-query";

import { ClientTasksTable } from "@/components/client-portal/ClientTasksTable";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useAuth } from "@/hooks/auth/useAuth";
import { fetchClientTasks } from "@/services/tasks/taskPageService";
import { groupClientTasks } from "@/utils/client-portal/clientTasks";

const NO_TASKS = [];

// The tasks of one project (social media, development or other) on its page in the client portal: those that wait for
// the client first, the finished ones last
export function ClientProjectTasksSection({ projectId }) {
  const { clientId } = useAuth();

  // Fetch the tasks of the client using the tasks API
  const tasksQuery = useQuery({ queryKey: QUERY_KEYS.CLIENT_TASKS, queryFn: fetchClientTasks });
  const projectTasks = (tasksQuery.data ?? NO_TASKS).filter((task) =>
    [task.sm_project_id, task.dev_project_id, task.other_project_id].includes(projectId),
  );
  const { open, closed } = groupClientTasks(projectTasks, clientId);

  return (
    <>
      {tasksQuery.isError ? (
        <ErrorBanner message={tasksQuery.error.message} onRetry={() => void tasksQuery.refetch()} />
      ) : null}
      {tasksQuery.isLoadingError ? null : (
        <ClientTasksTable
          title="Tasks"
          tasks={[...open, ...closed]}
          isLoading={tasksQuery.isPending}
          emptyMessage="No tasks to show for this project."
        />
      )}
    </>
  );
}
