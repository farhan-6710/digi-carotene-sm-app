import { TASK_TYPE_LABELS } from "@/features/tasks-management/constants/taskTypes";
import { TaskDetailCard } from "@/features/tasks-management/components/TaskDetailCard";
import { TaskPriorityBadge } from "@/features/tasks-management/components/TaskPriorityBadge";
import { TaskStatusBadge } from "@/features/tasks-management/components/TaskStatusBadge";
import type { TaskDetailSummaryProps } from "@/features/tasks-management/types/components";
import { formatAssigneeLabel } from "@/features/tasks-management/utils/taskAssigneeListUtils";
import { formatTaskEta } from "@/features/tasks-management/utils/taskDisplayUtils";
import { CLIENT_NAME_SUFFIX } from "@/features/tasks-management/constants/taskDrawer";

export function TaskDetailSummary({ task, showBlockedReason = false }: TaskDetailSummaryProps) {
  const followers = [
    ...task.followers.map((member) => member.member_name),
  ];

  return (
    <TaskDetailCard
      heading="Details"
      description={task.description}
      rows={[
        { label: "Project", value: task.projects?.project_name ?? "—" },
        { label: "Raised by", value: task.created_by?.member_name ?? "—" },
        {
          label: "Assigned to",
          value: formatAssigneeLabel(
            task.assignees,
            { member: task.assigned_to, client: task.client },
            { clientSuffix: CLIENT_NAME_SUFFIX },
          ),
        },
        { label: "Project manager", value: task.projects?.manager?.member_name ?? "—" },
        { label: "Followers", value: followers.length > 0 ? followers.join(", ") : "—" },
        { label: "Type", value: TASK_TYPE_LABELS[task.type] },
        { label: "Priority", value: <TaskPriorityBadge priority={task.priority} /> },
        { label: "Status", value: <TaskStatusBadge status={task.status} /> },
        { label: "Due", value: formatTaskEta(task.eta_date, task.eta_time) },
        ...(showBlockedReason ? [{ label: "Visible to client", value: task.client_visible ? "Yes" : "No" }] : []),
        ...(showBlockedReason && task.blocked_reason ? [{ label: "Blocked because", value: task.blocked_reason }] : []),
        ...(task.waiting_note ? [{ label: "Waiting for", value: task.waiting_note }] : []),
      ]}
    />
  );
}
