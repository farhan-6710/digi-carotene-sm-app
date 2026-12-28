import { Flag, Folder, UserPen, UserStar } from "lucide-react";

import { DetailsCard } from "@/components/shared/DetailsCard";
import { PersonName } from "@/components/shared/PersonName";
import { TaskPriorityText } from "@/components/tasks/TaskPriorityText";

// The quiet facts of a task or subtask for a client. What is empty is left out. The project of a task stands in its top card
export function ClientTaskFacts({ task }) {
  const requestedBy = task.created_by?.member_name;
  const project = task.parent ? task.projects?.project_name : null;
  const manager = task.projects?.manager?.member_name;

  return (
    <DetailsCard
      details={[
        ...(project ? [{ label: "Project", icon: Folder, value: project }] : []),
        ...(manager ? [{ label: "Manager", icon: UserStar, value: <PersonName name={manager} /> }] : []),
        ...(requestedBy ? [{ label: "Requested by", icon: UserPen, value: <PersonName name={requestedBy} /> }] : []),
        { label: "Priority", icon: Flag, value: <TaskPriorityText priority={task.priority} /> },
      ]}
    />
  );
}
