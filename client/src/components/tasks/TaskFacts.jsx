import { KeyFacts } from "@/components/clients/KeyFacts";
import { TaskDueText } from "@/components/tasks/TaskDueText";
import { TaskPriorityMenu } from "@/components/tasks/TaskPriorityMenu";
import { TaskPriorityText } from "@/components/tasks/TaskPriorityText";
import { TaskStatusLabel } from "@/components/tasks/TaskStatusLabel";
import { CLIENT_NAME_SUFFIX } from "@/constants/tasks/taskDrawer";
import { isTaskOverdue } from "@/utils/tasks/rescheduleUtils";
import { formatAssigneeLabel } from "@/utils/tasks/taskAssigneeUtils";
import { formatTaskEta } from "@/utils/tasks/taskDisplayUtils";

// The four most important facts of an open task or subtask. Who may edit it changes the priority right here
export function TaskFacts({ task, canEdit, quickEdit }) {
  const people = formatAssigneeLabel(
    task.assignees,
    { member: task.assigned_to, client: task.client },
    { clientSuffix: CLIENT_NAME_SUFFIX, empty: "Nobody yet" },
  );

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
