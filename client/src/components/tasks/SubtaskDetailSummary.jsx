import { TaskDetailCard } from "@/components/tasks/TaskDetailCard";
import { TaskPriorityBadge } from "@/components/tasks/TaskPriorityBadge";
import { TaskStatusBadge } from "@/components/tasks/TaskStatusBadge";
import { formatAssigneeLabel } from "@/utils/tasks/taskAssigneeUtils";
import { formatTaskEta } from "@/utils/tasks/taskDisplayUtils";
import { CLIENT_NAME_SUFFIX } from "@/constants/tasks/taskDrawer";

// The details of a subtask in the client portal, with the title of the task above it
export function SubtaskDetailSummary({ subtask }) {
  return (
    <TaskDetailCard
      heading="Details"
      description={subtask.description}
      rows={[
        { label: "Parent task", value: subtask.parent.title },
        { label: "Raised by", value: subtask.created_by?.member_name ?? "—" },
        {
          label: "Assigned to",
          value: formatAssigneeLabel(
            subtask.assignees,
            { member: subtask.assigned_to, client: subtask.client },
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
