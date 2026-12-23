import { StatusLabel } from "@/components/shared/StatusLabel";
import { TASK_STATUS_LABELS } from "@/constants/tasks/taskStatuses";
import { TASK_STEPS } from "@/constants/tasks/taskSteps";
import { useAuth } from "@/hooks/auth/useAuth";
import { isReviewer } from "@/utils/dashboard/waitingTasks";

// The status of a task in words, with a bar that shows how far it is. Orange when it waits for your review
export function TaskStatusLabel({ task }) {
  const { teamMemberId } = useAuth();
  return (
    <StatusLabel
      label={TASK_STATUS_LABELS[task.status]}
      {...TASK_STEPS[task.status]}
      needsYou={isReviewer(task, teamMemberId)}
    />
  );
}
