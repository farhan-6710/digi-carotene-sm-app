import { format } from "date-fns";

import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { TaskDueText } from "@/components/tasks/TaskDueText";
import { TaskPriorityText } from "@/components/tasks/TaskPriorityText";
import { TaskStatusLabel } from "@/components/tasks/TaskStatusLabel";
import { TaskTitleCell } from "@/components/tasks/TaskTitleCell";
import { formatAssigneeLabel } from "@/utils/tasks/taskAssigneeUtils";

const QuietText = ({ text }) => <p className="truncate text-muted-foreground" title={text}>{text}</p>;

// One cell of the task list. detail: the small text under the title
export function TaskCell({ task, column, detail }) {
  switch (column) {
    case "key":
      return <QuietText text={task.key} />;
    case "title":
      return <TaskTitleCell task={task} detail={detail} />;
    case "project":
      return <QuietText text={task.projects?.project_name ?? "—"} />;
    case "raised_by":
      return <QuietText text={task.created_by?.member_name ?? "—"} />;
    case "assignees": {
      const names = formatAssigneeLabel(task.assignees, { member: task.assigned_to, client: task.client }, { empty: "Nobody" });
      return (
        <p className="flex min-w-0 items-center gap-2" title={names}>
          {names === "Nobody" ? null : <PersonAvatar name={names.split(",")[0]} className="size-6 text-xs" />}
          <span className="truncate">{names}</span>
        </p>
      );
    }
    case "priority":
      return <TaskPriorityText priority={task.priority} />;
    case "due":
      return <TaskDueText task={task} />;
    case "status":
      return <TaskStatusLabel task={task} />;
    case "updated":
      return <QuietText text={format(new Date(task.updated_at), "MMM d")} />;
  }
}
