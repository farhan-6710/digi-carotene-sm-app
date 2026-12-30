import { ClientTasksTableRow } from "@/components/client-portal/ClientTasksTableRow";
import { DataTable } from "@/components/shared/DataTable";
import { CLIENT_TASKS_TABLE } from "@/constants/client-portal/clientTables";

// Tasks of a client, on the page Tasks and on the page of a project
export function ClientTasksTable({ title, tasks, isLoading, emptyPicture = "no-tasks", emptyMessage, filters }) {
  return (
    <DataTable
      title={title}
      count={isLoading ? undefined : tasks.length}
      gridClass={CLIENT_TASKS_TABLE.gridClass}
      columns={CLIENT_TASKS_TABLE.columns}
      emptyPicture={emptyPicture}
      emptyMessage={emptyMessage}
      isLoading={isLoading}
      isEmpty={tasks.length === 0}
      actions={filters}
    >
      {tasks.map((task) => (
        <ClientTasksTableRow key={task.id} task={task} />
      ))}
    </DataTable>
  );
}
