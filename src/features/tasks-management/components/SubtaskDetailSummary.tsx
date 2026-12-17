import { TaskDetailCard } from "@/features/tasks-management/components/TaskDetailCard";
import { TaskPriorityBadge } from "@/features/tasks-management/components/TaskPriorityBadge";
import { TaskStatusBadge } from "@/features/tasks-management/components/TaskStatusBadge";
import type { SubtaskDetailSummaryProps } from "@/features/tasks-management/types/components";
import { formatAssigneeLabel } from "@/features/tasks-management/utils/taskAssigneeListUtils";
import { formatTaskEta } from "@/features/tasks-management/utils/taskDisplayUtils";
import { CLIENT_NAME_SUFFIX } from "@/features/tasks-management/constants/taskDrawer";

export function SubtaskDetailSummary({ subtask, parentTaskTitle }: SubtaskDetailSummaryProps) {
  const raiserLabel =
    subtask.created_by?.member_name ??
    (subtask.created_by_client ? `${subtask.created_by_client.client_name}${CLIENT_NAME_SUFFIX}` : "—");

  return (
    <TaskDetailCard
      heading="Details"
      description={subtask.description}
      rows={[
        ...(parentTaskTitle ? [{ label: "Parent task", value: parentTaskTitle }] : []),
        { label: "Raised by", value: raiserLabel },
        {
          label: "Assigned to",
          value: formatAssigneeLabel(
            subtask.assignees,
            { member: subtask.assigned_to, client: subtask.assigned_to_client },
            { clientSuffix: CLIENT_NAME_SUFFIX },
          ),
        },
        { label: "Priority", value: <TaskPriorityBadge priority={subtask.priority} /> },
        { label: "Status", value: <TaskStatusBadge status={subtask.status} /> },
        { label: "Due", value: formatTaskEta(subtask.eta_date, subtask.eta_time) },
        ...(subtask.blocked_reason ? [{ label: "Blocked because", value: subtask.blocked_reason }] : []),
        ...(subtask.waiting_note ? [{ label: "Waiting for", value: subtask.waiting_note }] : []),
      ]}
    />
  );
}
