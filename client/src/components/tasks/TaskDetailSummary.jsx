import { TASK_TYPE_LABELS } from "@/constants/tasks/taskTypes";
import { TaskDetailCard } from "@/components/tasks/TaskDetailCard";
import { TaskPriorityBadge } from "@/components/tasks/TaskPriorityBadge";
import { TaskStatusBadge } from "@/components/tasks/TaskStatusBadge";
import { formatAssigneeLabel } from "@/utils/tasks/taskAssigneeUtils";
import { formatTaskEta } from "@/utils/tasks/taskDisplayUtils";
import { CLIENT_NAME_SUFFIX } from "@/constants/tasks/taskDrawer";

// The details of a task in the client portal
export function TaskDetailSummary({ task }) {
  const followers = task.followers.map((member) => member.member_name);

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
        ...(task.waiting_note ? [{ label: "Waiting for", value: task.waiting_note }] : []),
      ]}
    />
  );
}
