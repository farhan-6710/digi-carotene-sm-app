import { KeyFacts } from "@/components/shared/KeyFacts";
import { TaskDueText } from "@/components/tasks/TaskDueText";
import { TaskPriorityMenu } from "@/components/tasks/TaskPriorityMenu";
import { TaskPriorityText } from "@/components/tasks/TaskPriorityText";
import { TaskStatusLabel } from "@/components/tasks/TaskStatusLabel";
import { isTaskOverdue } from "@/utils/tasks/rescheduleUtils";
import { formatAssigneeLabel } from "@/utils/tasks/taskAssigneeUtils";
import { formatTaskEta } from "@/utils/tasks/taskDisplayUtils";

// The four most important facts of an open task or subtask. Who may edit it changes the priority right here
export function TaskFacts({ task, canEdit, quickEdit }) {
  const people = formatAssigneeLabel(task.assignees, { empty: "Nobody yet" });

  return (
    <KeyFacts
      facts={[
        { label: "Status", value: <TaskStatusLabel task={task} /> },
        {
          label: "Due",
          value: <TaskDueText task={task} />,
          hint: task.eta_date && isTaskOverdue(task, new Date()) ? formatTaskEta(task.eta_date, task.eta_time) : null,
        },
        { label: "Who does it", value: people },
        canEdit
          ? { label: "Priority", action: <TaskPriorityMenu task={task} quickEdit={quickEdit} /> }
          : { label: "Priority", value: <TaskPriorityText priority={task.priority} /> },
      ]}
    />
  );
}
