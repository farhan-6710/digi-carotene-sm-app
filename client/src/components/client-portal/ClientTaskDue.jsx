import { EmptyCell } from "@/components/shared/EmptyCell";
import { TaskDueText } from "@/components/tasks/TaskDueText";
import { useAuth } from "@/hooks/auth/useAuth";
import { isWaitingForClient } from "@/utils/client-portal/clientTasks";
import { formatTaskEtaShort } from "@/utils/tasks/taskDisplayUtils";

// When a task is due. Only a task that waits for the client says in red that it is late: the others are up to the team
export function ClientTaskDue({ task }) {
  const { clientId } = useAuth();
  if (isWaitingForClient(task, clientId)) return <TaskDueText task={task} />;
  return task.eta_date ? <span>{formatTaskEtaShort(task.eta_date, task.eta_time)}</span> : <EmptyCell />;
}
