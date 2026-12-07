import { TaskDetailCard } from "@/features/tasks-management/components/TaskDetailCard";
import { TaskPriorityBadge } from "@/features/tasks-management/components/TaskPriorityBadge";
import { TaskStatusBadge } from "@/features/tasks-management/components/TaskStatusBadge";
import type { TaskDetailSummaryProps } from "@/features/tasks-management/types/components";
import { formatAssigneeLabel } from "@/features/tasks-management/utils/taskAssigneeListUtils";
import { formatTaskEta } from "@/features/tasks-management/utils/taskDisplayUtils";

const CLIENT_SUFFIX = " (client)";

export function TaskDetailSummary({ task }: TaskDetailSummaryProps) {
  const dependencies = [
    ...task.tagged_members.map((member) => member.member_name),
    ...(task.dependency_client ? [`${task.dependency_client.client_name}${CLIENT_SUFFIX}`] : []),
  ];

  return (
    <TaskDetailCard
      heading="Task details"
      description={task.description}
      rows={[
        { label: "Project", value: task.projects?.project_name ?? "—" },
        { label: "Raised by", value: task.created_by?.member_name ?? "—" },
        {
          label: "Assigned to",
          value: formatAssigneeLabel(
            task.assignees,
            { member: task.assigned_to, client: task.client },
            { clientSuffix: CLIENT_SUFFIX },
          ),
        },
        { label: "Project manager", value: task.projects?.manager?.member_name ?? "—" },
        { label: "Dependencies", value: dependencies.length > 0 ? dependencies.join(", ") : "—" },
        { label: "Priority", value: <TaskPriorityBadge priority={task.priority} /> },
        { label: "ETA", value: formatTaskEta(task.eta_date, task.eta_time) },
        { label: "Status", value: <TaskStatusBadge status={task.status} /> },
      ]}
    />
  );
}
