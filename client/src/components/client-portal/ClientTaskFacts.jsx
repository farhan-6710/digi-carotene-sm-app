import { ClientTaskDue } from "@/components/client-portal/ClientTaskDue";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { TaskDetailCard } from "@/components/tasks/TaskDetailCard";
import { TaskPriorityText } from "@/components/tasks/TaskPriorityText";
import { useAuth } from "@/hooks/auth/useAuth";
import { getClientTaskStatus } from "@/utils/client-portal/clientTasks";
import { formatAssigneeLabel } from "@/utils/tasks/taskAssigneeUtils";

// What a client sees of a task or a subtask: the description, then how far it is, until when and who does it
export function ClientTaskFacts({ task }) {
  const { clientId } = useAuth();

  return (
    <TaskDetailCard
      heading="Details"
      description={task.description}
      rows={[
        { label: "Status", value: <StatusLabel {...getClientTaskStatus(task, clientId)} /> },
        { label: "Due", value: <ClientTaskDue task={task} /> },
        { label: "Done by", value: formatAssigneeLabel(task.assignees, { member: task.assigned_to, client: task.client }) },
        { label: "Asked by", value: task.created_by?.member_name ?? "—" },
        { label: "Project", value: task.projects?.project_name ?? "—" },
        { label: "Project manager", value: task.projects?.manager?.member_name ?? "—" },
        { label: "Priority", value: <TaskPriorityText priority={task.priority} /> },
        ...(task.blocked_reason ? [{ label: "On hold because", value: task.blocked_reason }] : []),
      ]}
    />
  );
}
