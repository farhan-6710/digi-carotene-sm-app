import { CalendarDays, Eye, Folder, Tag, UserCheck, UserPen, UserStar, Users } from "lucide-react";

import { DetailsCard } from "@/components/shared/DetailsCard";
import { PersonName } from "@/components/shared/PersonName";
import { TASK_TYPE_LABELS } from "@/constants/tasks/taskTypes";
import { formatTaskEta } from "@/utils/tasks/taskDisplayUtils";

const toPerson = (name) => (name ? <PersonName name={name} /> : "—");

// The quiet facts of an open task or subtask
export function TaskDetailsCard({ task, reviewerName }) {
  const details = [
    { label: "Due", icon: CalendarDays, value: task.eta_date ? formatTaskEta(task.eta_date, task.eta_time) : "No date" },
    { label: "Raised by", icon: UserPen, value: toPerson(task.created_by?.member_name) },
    { label: "Reviewer", icon: UserCheck, value: toPerson(reviewerName) },
  ];
  // A subtask takes these from its task
  const taskOnly = [
    { label: "Project", icon: Folder, value: task.projects?.project_name ?? "—" },
    { label: "Manager", icon: UserStar, value: toPerson(task.projects?.manager?.member_name) },
    { label: "Followers", icon: Users, value: task.followers.map((member) => member.member_name).join(", ") || "—" },
    { label: "Type", icon: Tag, value: TASK_TYPE_LABELS[task.type] },
    { label: "Client", icon: Eye, value: task.client_visible ? "Can see this task" : "Can't see this task" },
  ];

  return <DetailsCard details={task.parent ? details : [...details, ...taskOnly]} />;
}
