import { useQuery } from "@tanstack/react-query";

import { ClientTasksTableRow } from "@/components/client-portal/ClientTasksTableRow";
import { DataTable } from "@/components/shared/DataTable";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { CLIENT_TASKS_TABLE } from "@/constants/client-portal/tasksTable";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { fetchClientTasks } from "@/services/tasks/taskPageService";

const NO_TASKS = [];

// The tasks of one project (social media, development or other) on its page in the client portal, view only
export function ClientProjectTasksSection({ projectId }) {
  // Fetch the tasks of the client using the tasks API
  const tasksQuery = useQuery({ queryKey: QUERY_KEYS.CLIENT_TASKS, queryFn: fetchClientTasks });
  const projectTasks = (tasksQuery.data ?? NO_TASKS).filter((task) =>
    [task.sm_project_id, task.dev_project_id, task.other_project_id].includes(projectId),
  );

  return (
    <>
      {tasksQuery.isError ? (
        <ErrorBanner message={tasksQuery.error.message} onRetry={() => void tasksQuery.refetch()} />
      ) : null}
      {tasksQuery.isLoadingError ? null : (
        <DataTable
          title="Project tasks"
          description="Tasks on this project that include your brand. Open one to review and chat."
          gridClass={CLIENT_TASKS_TABLE.gridClass}
          columns={CLIENT_TASKS_TABLE.columns}
          emptyPicture="no-tasks"
          emptyMessage="No tasks on this project yet."
          isLoading={tasksQuery.isPending}
          isEmpty={projectTasks.length === 0}
        >
          {projectTasks.map((task) => (
            <ClientTasksTableRow key={task.id} task={task} />
          ))}
        </DataTable>
      )}
    </>
  );
}
