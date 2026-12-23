import { ClientTaskDue } from "@/components/client-portal/ClientTaskDue";
import { DataTableRow } from "@/components/shared/DataTableRow";
import { EmptyCell } from "@/components/shared/EmptyCell";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { CLIENT_TASKS_TABLE } from "@/constants/client-portal/tasksTable";
import { buildClientTaskDetailPath } from "@/constants/routes/clientPortalTaskRoutes";
import { useAuth } from "@/hooks/auth/useAuth";
import { cn } from "@/lib/utils";
import { getClientTaskStatus } from "@/utils/client-portal/clientTasks";
import { formatAssigneeLabel } from "@/utils/tasks/taskAssigneeUtils";

// One task of a client. When it waits for them, the line below the title says what for. A click opens it
export function ClientTasksTableRow({ task }) {
  const { clientId } = useAuth();
  const status = getClientTaskStatus(task, clientId);
  const note = (status.needsYou && task.waiting_note) || task.description;

  return (
    <DataTableRow
      to={buildClientTaskDetailPath(task.id)}
      className={cn("grid items-center gap-2 px-4 py-3 sm:gap-4 sm:px-5", CLIENT_TASKS_TABLE.gridClass)}
    >
      <div>
        <p className="font-semibold wrap-anywhere">{task.title}</p>
        {note ? <p className="mt-0.5 line-clamp-2 text-xs font-normal text-muted-foreground">{note}</p> : null}
      </div>
      <p className="wrap-anywhere">{task.projects?.project_name ?? <EmptyCell />}</p>
      <p className="wrap-anywhere">
        {formatAssigneeLabel(task.assignees, { member: task.assigned_to, client: task.client })}
      </p>
      <div>
        <ClientTaskDue task={task} />
      </div>
      <div>
        <StatusLabel {...status} />
      </div>
    </DataTableRow>
  );
}
