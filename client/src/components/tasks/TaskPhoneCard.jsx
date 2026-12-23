import { TaskDueText } from "@/components/tasks/TaskDueText";
import { TaskPriorityText } from "@/components/tasks/TaskPriorityText";
import { TaskStatusLabel } from "@/components/tasks/TaskStatusLabel";
import { TaskTitleCell } from "@/components/tasks/TaskTitleCell";
import { formatAssigneeLabel } from "@/utils/tasks/taskAssigneeUtils";

// One task in the list on a phone: the title, the project and people, then the due date and status
export function TaskPhoneCard({ task, project, checkbox, menu }) {
  const people = formatAssigneeLabel(task.assignees, { member: task.assigned_to, client: task.client }, { empty: "Nobody" });

  return (
    <div className="flex items-start gap-3 md:hidden">
      {checkbox ? <div className="pt-0.5">{checkbox}</div> : null}
      <div className="min-w-0 flex-1 text-sm">
        <TaskTitleCell task={task} detail={[people, project].filter(Boolean).join(" · ")} />
        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
          <TaskDueText task={task} />
          <TaskStatusLabel task={task} />
          {task.priority === "high" ? <TaskPriorityText priority="high" /> : null}
        </div>
      </div>
      {menu}
    </div>
  );
}
