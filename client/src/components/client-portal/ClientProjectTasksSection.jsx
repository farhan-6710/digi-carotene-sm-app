import { useMemo } from "react";

import { ClientTasksTableRow } from "@/components/client-portal/ClientTasksTableRow";
import { clientTasksDirectoryConfig } from "@/constants/client-portal/tasksDirectory";
import { useClientTasksQuery } from "@/hooks/client-portal/useClientTasksQuery";
import { DataTable } from "@/components/shared/DataTable";
import { ErrorBanner } from "@/components/shared/ErrorBanner";

/** Read-only tasks for one project (SM, dev or other), same rows as the client tasks page. */
export function ClientProjectTasksSection({ projectId }) {
  const { tasks, isLoading, error } = useClientTasksQuery();
  const projectTasks = useMemo(
    () =>
      tasks.filter((task) =>
        [task.sm_project_id, task.dev_project_id, task.other_project_id].includes(projectId),
      ),
    [tasks, projectId],
  );

  if (error) return <ErrorBanner message={error} />;

  return (
    <DataTable
      title="Project tasks"
      description="Tasks on this project that include your brand. Open one to review and chat."
      gridClass={clientTasksDirectoryConfig.gridClass}
      columns={clientTasksDirectoryConfig.columns}
      emptyMessage="No tasks on this project yet."
      isLoading={isLoading}
      isEmpty={projectTasks.length === 0}
    >
      {projectTasks.map((task) => (
        <ClientTasksTableRow key={task.id} task={task} />
      ))}
    </DataTable>
  );
}
