import { Link } from "react-router";

import { StatusLabel } from "@/components/shared/StatusLabel";
import { TASKS_PATH } from "@/constants/routes/tasksRoutes";
import { TASK_STATUS_LABELS } from "@/constants/tasks/taskStatuses";
import { TASK_STEPS } from "@/constants/tasks/taskSteps";

// A task key in a comment: a link with the task's live status, or a plain link when not found
export function TaskKeyChip({ taskKey, info }) {
  const to = `${TASKS_PATH}/${taskKey}`;
  if (!info) return <Link to={to} className="font-semibold underline">{taskKey}</Link>;
  return (
    <Link
      to={to}
      title={info.title}
      className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-1.5 py-0.5 align-middle text-xs font-semibold text-foreground no-underline hover:bg-muted"
    >
      {taskKey}
      <StatusLabel label={TASK_STATUS_LABELS[info.status]} {...TASK_STEPS[info.status]} className="text-xs font-normal" />
    </Link>
  );
}
