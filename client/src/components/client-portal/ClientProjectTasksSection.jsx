import { useQuery } from "@tanstack/react-query";

import { ClientTasksTable } from "@/components/client-portal/ClientTasksTable";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchClientTasks } from "@/services/tasks/taskPageService";
import { groupClientTasks } from "@/utils/client-portal/clientTasks";
import { isTaskOfProject } from "@/utils/projects/isTaskOfProject";

const NO_TASKS = [];

// The tasks of one project (social media, development or other) on its page in the client portal: those that wait for
// the client first, the finished ones last
export function ClientProjectTasksSection({ projectId }) {
  // Fetch the tasks of the client using the tasks API
  const tasksQuery = useQuery({ queryKey: QUERY_KEYS.CLIENT_TASKS, queryFn: fetchClientTasks });
  const projectTasks = (tasksQuery.data ?? NO_TASKS).filter((task) => isTaskOfProject(task, projectId));
  const { open, closed } = groupClientTasks(projectTasks);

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
