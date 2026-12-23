import { TaskDetailRows } from "@/components/tasks/TaskDetailRows";
import { TaskPanel } from "@/components/tasks/TaskPanel";
import { TASK_TYPE_LABELS } from "@/constants/tasks/taskTypes";

// The less important details of an open task or subtask, below everything else
export function TaskMoreDetails({ task, reviewerName }) {
  const followers = task.followers.map((member) => member.member_name).join(", ");
  const people = [
    { label: "Raised by", value: task.created_by?.member_name ?? "—" },
    { label: "Reviewer", value: reviewerName ?? "—" },
  ];
  // A subtask takes these from its task
  const taskOnly = [
    { label: "Project manager", value: task.projects?.manager?.member_name ?? "—" },
    { label: "Followers", value: followers || "—" },
    { label: "Type", value: TASK_TYPE_LABELS[task.type] },
    { label: "Visible to client", value: task.client_visible ? "Yes" : "No" },
  ];

  return (
    <TaskPanel title="More details">
      <TaskDetailRows rows={task.parent ? people : [...people, ...taskOnly]} />
    </TaskPanel>
  );
}
